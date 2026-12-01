import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  UserPlus,
} from 'lucide-react';
import {
  BANDS,
  FESTIVAL_BANNER_IMAGE,
  getUniqueEvents,
  GIGS,
  SCHEDULE_UPDATED_AT,
} from '../data/gigs';
import { Gig } from '../types/gig';
import { buildTasteRecommendations } from '../utils/recommendations';
import { SmartImage } from './SmartImage';

interface DiscoverySectionProps {
  savedGigKeys: string[];
  followedBands: string[];
  onSelectBand: (bandName: string) => void;
  onToggleSaveGig: (gig: Gig) => void;
  onToggleFollow: (bandName: string) => void;
  onOpenImageCredits: () => void;
}

type FilterOption =
  | 'all'
  | 'upcoming-open'
  | 'concert'
  | 'festival'
  | 'club'
  | '그루브있는'
  | '떼창유발';

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: '전체 일정' },
  { id: 'upcoming-open', label: '예매 오픈 예정' },
  { id: 'concert', label: '단독 콘서트' },
  { id: 'festival', label: '페스티벌 · 합동' },
  { id: 'club', label: '소극장 · 클럽' },
  { id: '그루브있는', label: '#그루브있는' },
  { id: '떼창유발', label: '#떼창유발' },
];

const STARTER_FOLLOW_BANDS = ['실리카겔', '터치드', '잔나비', '한로로', '웨이브 투 어스', '엔플라잉'];

export function DiscoverySection({
  savedGigKeys,
  followedBands,
  onSelectBand,
  onToggleSaveGig,
  onToggleFollow,
  onOpenImageCredits,
}: DiscoverySectionProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [artistFilter, setArtistFilter] = useState<'all' | 'upcoming' | 'none'>('all');
  const [showAllRecommendations, setShowAllRecommendations] = useState(false);

  const tasteProfile = useMemo(
    () => buildTasteRecommendations(followedBands, BANDS, GIGS),
    [followedBands]
  );

  const visibleRecommendations = useMemo(
    () => tasteProfile.recommendations.slice(0, showAllRecommendations ? 6 : 3),
    [tasteProfile.recommendations, showAllRecommendations]
  );

  const followedSummaryText = useMemo(() => {
    const names = tasteProfile.followedBandObjects.map((b) => b.name);
    if (names.length === 0) return '';
    if (names.length <= 3) return names.join(' · ');
    return `${names.slice(0, 3).join(' · ')} 외 ${names.length - 3}팀`;
  }, [tasteProfile.followedBandObjects]);

  const tasteTraitsText = useMemo(() => {
    const traits = [
      ...tasteProfile.topGenres.slice(0, 2),
      ...tasteProfile.topMoods.slice(0, 2).map((m) => m.replace(/_/g, ' ')),
    ];
    return Array.from(new Set(traits)).slice(0, 3).join(' · ');
  }, [tasteProfile.topGenres, tasteProfile.topMoods]);

  const spotlightFestival =
    GIGS.find((g) => g.sharedEventKey === 'cdf-2026-2027') ?? GIGS[0];

  const isSaved = (gig: Gig) =>
    savedGigKeys.includes(gig.sharedEventKey ?? gig.id) || savedGigKeys.includes(gig.id);

  const uniqueUpcomingGigs = useMemo(() => getUniqueEvents(GIGS), []);

  const filteredGigs = useMemo(() => {
    if (activeFilter === 'all') return uniqueUpcomingGigs;
    if (activeFilter === 'upcoming-open') {
      return uniqueUpcomingGigs.filter(
        (g) => g.ticketOpenStatus === 'upcoming' || g.ticketOpenStatus === 'tba'
      );
    }
    if (activeFilter === 'concert' || activeFilter === 'festival' || activeFilter === 'club') {
      return uniqueUpcomingGigs.filter((g) => g.type === activeFilter);
    }
    return uniqueUpcomingGigs.filter((g) => g.moodTags.includes(activeFilter));
  }, [activeFilter, uniqueUpcomingGigs]);

  const filteredBands = useMemo(() => {
    if (artistFilter === 'all') return BANDS;
    return BANDS.filter((band) => {
      const count = GIGS.filter((g) => g.bandId === band.id).length;
      return artistFilter === 'upcoming' ? count > 0 : count === 0;
    });
  }, [artistFilter]);

  const upcomingBandCount = useMemo(
    () => BANDS.filter((b) => GIGS.some((g) => g.bandId === b.id)).length,
    []
  );

  const spotlightSaved = isSaved(spotlightFestival);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-16 pb-16">
      {/* Spotlight Festival Feature: COUNTDOWN FANTASY 2026-2027 */}
      <section aria-label="스페셜 연말 페스티벌">
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#1E1E1E]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 relative min-h-[240px] sm:min-h-[300px]">
              <SmartImage
                src={FESTIVAL_BANNER_IMAGE}
                alt="카운트다운 판타지 2026-2027 메인 스테이지"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#121212]/90 via-[#121212]/30 to-transparent" />
            </div>

            <div className="lg:col-span-5 p-6 sm:p-9 flex flex-col justify-between bg-[#1E1E1E]">
              <div>
                <p className="text-xs font-semibold text-[#F2B441] tracking-wide mb-2">
                  연말 심야 밴드 페스티벌 · 공식 라인업 확정
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance mb-3">
                  카운트다운 판타지 2026-2027
                </h2>
                <p className="text-sm text-neutral-300 leading-relaxed mb-5">
                  실리카겔, 혁오, 터치드, 라쿠나, 원위, 극동아시아타이거즈 등 20팀이 총 3개 스테이지에서 2026년의 마지막 밤과 새해를 함께 엽니다.
                </p>
                <div className="text-xs text-neutral-400 space-y-2 font-mono-num tabular-nums">
                  <p className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#088F8F] shrink-0" />
                    <span>2026. 12. 31 (목) 15:00 ~ 심야 카운트다운</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#088F8F] shrink-0" />
                    <span>일산 킨텍스 제2전시장 7·8홀</span>
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 space-y-4">
                <div className="bg-[#121212] border border-white/10 rounded-xl px-4 py-3">
                  <p className="text-[11px] font-semibold text-[#F2B441] mb-1">
                    예매 오픈 일정 · {spotlightFestival.ticketVendor}
                  </p>
                  <p className="text-sm font-bold text-white font-mono-num tabular-nums">
                    {spotlightFestival.ticketOpenAt}
                  </p>
                  {spotlightFestival.presaleNote && (
                    <p className="text-[11px] text-neutral-400 mt-1">
                      {spotlightFestival.presaleNote}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleSaveGig(spotlightFestival)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors whitespace-nowrap min-h-[44px] ${
                      spotlightSaved
                        ? 'bg-[#72F2B4] text-[#121212]'
                        : 'bg-[#088F8F] hover:bg-[#067272] text-white'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 shrink-0 ${spotlightSaved ? 'fill-current' : ''}`} />
                    <span>{spotlightSaved ? '관심 일정 저장됨' : '관심 일정 저장'}</span>
                  </button>
                  {spotlightFestival.sourceUrl && (
                    <a
                      href={spotlightFestival.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 text-neutral-200 hover:text-white hover:border-white/35 text-xs font-semibold transition-colors whitespace-nowrap min-h-[44px]"
                    >
                      <span>공식 공지</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Taste-based Band Recommendations: '이런 밴드는 어때요?' */}
      <section aria-label="취향 기반 추천 밴드">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              이런 밴드는 어때요?
            </h2>
            {tasteProfile.followedBandObjects.length > 0 ? (
              <p className="text-sm text-neutral-400 mt-1">
                팔로우한 <span className="text-neutral-200 font-medium">{followedSummaryText}</span> 기반
                {tasteTraitsText && (
                  <>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="text-[#72F2B4]">{tasteTraitsText}</span> 취향 분석
                  </>
                )}
              </p>
            ) : (
              <p className="text-sm text-neutral-400 mt-1">
                관심 있는 밴드를 팔로우하면 음악 성향을 분석해 아직 팔로우하지 않은 비슷한 밴드를 추천해 드립니다.
              </p>
            )}
          </div>

          {tasteProfile.recommendations.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllRecommendations((prev) => !prev)}
              className="self-start sm:self-auto px-3.5 py-2 rounded-lg text-xs font-medium bg-[#1E1E1E] text-neutral-300 border border-white/10 hover:text-white hover:border-white/25 transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {showAllRecommendations
                ? '간략히 보기'
                : `추천 더 보기 (${Math.min(tasteProfile.recommendations.length, 6)}팀)`}
            </button>
          )}
        </div>

        {tasteProfile.followedBandObjects.length === 0 ? (
          <div className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-6 sm:p-8">
            <p className="text-base font-semibold text-white mb-1.5">
              먼저 좋아하는 밴드를 1팀 이상 팔로우해 보세요
            </p>
            <p className="text-sm text-neutral-400 mb-5">
              아래 밴드를 눌러 팔로우하면 장르와 분위기 성향을 분석해 맞춤 밴드를 바로 추천합니다.
            </p>
            <div className="flex flex-wrap gap-2">
              {STARTER_FOLLOW_BANDS.map((bandName) => (
                <button
                  key={bandName}
                  type="button"
                  onClick={() => onToggleFollow(bandName)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#121212] border border-white/10 hover:border-[#088F8F] text-neutral-200 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap min-h-[40px]"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#72F2B4] shrink-0" />
                  <span>{bandName} 팔로우</span>
                </button>
              ))}
            </div>
          </div>
        ) : visibleRecommendations.length === 0 ? (
          <div className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-8 text-center">
            <p className="text-base font-semibold text-white mb-1">
              등록된 모든 밴드를 팔로우하고 있습니다
            </p>
            <p className="text-sm text-neutral-400">
              새로운 밴드가 등록되면 취향에 맞춰 이곳에 추천해 드립니다.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleRecommendations.map((rec) => {
              const { band, reasonText, upcomingGigCount, nextGig } = rec;
              return (
                <article
                  key={band.id}
                  className="bg-[#1E1E1E] border border-white/10 hover:border-white/25 rounded-2xl overflow-hidden flex flex-col transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBand(band.name)}
                    className="relative aspect-[16/10] bg-[#121212] overflow-hidden text-left group w-full"
                  >
                    <SmartImage
                      src={band.imageUrl}
                      alt={band.name}
                      className="w-full h-full object-cover object-[center_22%] group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-base font-bold text-white truncate group-hover:text-[#72F2B4] transition-colors">
                          {band.name}
                        </p>
                        <p className="text-[11px] text-neutral-300 truncate">
                          {band.englishName}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-mono-num tabular-nums shrink-0 ${
                          upcomingGigCount > 0 ? 'text-[#72F2B4] font-semibold' : 'text-neutral-300'
                        }`}
                      >
                        {upcomingGigCount > 0 ? `예정 공연 ${upcomingGigCount}건` : '일정 없음'}
                      </span>
                    </div>
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <p className="text-xs text-neutral-400 truncate">
                        <span>{band.genres.join(' · ')}</span>
                        {band.representativeTracks[0] && (
                          <>
                            <span aria-hidden="true" className="mx-1.5">·</span>
                            <span>대표곡 {band.representativeTracks[0]}</span>
                          </>
                        )}
                      </p>

                      <p className="text-sm font-medium text-neutral-100 leading-snug">
                        {reasonText}
                      </p>

                      {nextGig ? (
                        <p className="text-xs text-neutral-400 flex items-center gap-1.5 truncate font-mono-num tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#088F8F] shrink-0" />
                          <span className="truncate">
                            다음 일정 {nextGig.displayDate} · {nextGig.venue}
                          </span>
                        </p>
                      ) : (
                        <p className="text-xs text-neutral-500">
                          현재 확정된 공연 일정 없음 · 팔로우해 새 일정 확인
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => onToggleFollow(band.name)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#088F8F] hover:bg-[#067272] text-white text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px]"
                      >
                        <UserPlus className="w-3.5 h-3.5 shrink-0" />
                        <span>팔로우</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectBand(band.name)}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white hover:border-white/30 text-xs font-medium transition-colors whitespace-nowrap min-h-[38px]"
                      >
                        <span>프로필 · 일정</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Filterable Upcoming Gigs Grid */}
      <section aria-label="다가오는 공연 일정 탐색">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              공식 공연 일정 · 예매 오픈 안내
            </h2>
            <p className="text-sm text-neutral-400 mt-1">
              {SCHEDULE_UPDATED_AT} · 2026년 11월 28일 ~ 2027년 2월 확정 일정 ({filteredGigs.length}건)
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="공연 필터"
          >
            {FILTERS.map((filter) => {
              const active = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                    active
                      ? 'bg-[#088F8F] text-white'
                      : 'bg-[#1E1E1E] text-neutral-300 border border-white/10 hover:text-white hover:border-white/25'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredGigs.length === 0 ? (
          <div className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-10 text-center">
            <p className="text-base font-semibold text-white mb-2">
              다가오는 공연 일정이 없습니다
            </p>
            <p className="text-sm text-neutral-400 mb-5">
              선택한 필터 조건에 맞는 예정된 공연이 아직 없습니다.
            </p>
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="px-5 py-2.5 rounded-xl bg-[#088F8F] hover:bg-[#067272] text-white text-sm font-semibold transition-colors min-h-[40px]"
            >
              전체 일정 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGigs.map((gig) => {
              const isFestival = gig.type === 'festival';
              const isUpcomingOpen = gig.ticketOpenStatus === 'upcoming';
              const saved = isSaved(gig);
              const displayArtistLabel =
                gig.sharedEventKey && gig.lineup
                  ? gig.lineup.slice(0, 3).join(' · ') + (gig.lineup.length > 3 ? ' 외' : '')
                  : gig.bandName;

              return (
                <article
                  key={gig.id}
                  className="bg-[#1E1E1E] border border-white/10 hover:border-white/25 rounded-2xl overflow-hidden flex flex-col transition-colors"
                >
                  <div className="relative aspect-[4/3] bg-[#121212] overflow-hidden">
                    <SmartImage
                      src={gig.posterImage}
                      alt={`${displayArtistLabel} - ${gig.title}`}
                      className="w-full h-full object-cover object-[center_22%]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectBand(gig.bandName)}
                        className="text-xs font-semibold text-[#72F2B4] hover:underline text-left truncate"
                      >
                        {displayArtistLabel}
                      </button>
                      <span className="text-xs font-mono-num tabular-nums text-neutral-100 shrink-0">
                        {gig.displayDate}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs text-neutral-400 mb-1.5">
                        <span className={isFestival ? 'text-[#F2B441] font-medium' : ''}>
                          {isFestival ? '페스티벌 · 합동' : gig.type === 'club' ? '소극장 · 클럽' : '단독 콘서트'}
                        </span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{gig.city}</span>
                      </p>
                      <h3 className="text-base font-bold text-white leading-snug mb-2 line-clamp-2">
                        {gig.title}
                      </h3>
                      <p className="text-xs text-neutral-400 flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span className="truncate">{gig.venue}</span>
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-white/10">
                      <div className="bg-[#121212]/90 border border-white/8 rounded-xl px-3.5 py-2.5 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`font-semibold inline-flex items-center gap-1 ${
                              isUpcomingOpen ? 'text-[#F2B441]' : 'text-[#72F2B4]'
                            }`}
                          >
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>
                              {isUpcomingOpen
                                ? '예매 오픈 예정'
                                : gig.ticketOpenStatus === 'open'
                                ? '예매 진행 중'
                                : '오픈 일정 추후 공지'}
                            </span>
                          </span>
                          <span className="text-neutral-400 truncate">{gig.ticketVendor}</span>
                        </div>
                        <p className="text-xs font-semibold text-white font-mono-num tabular-nums">
                          {gig.ticketOpenAt}
                        </p>
                        {gig.presaleNote && (
                          <p className="text-[11px] text-neutral-400 truncate">
                            {gig.presaleNote}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleSaveGig(gig)}
                          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-h-[38px] ${
                            saved
                              ? 'bg-[#72F2B4]/15 border border-[#72F2B4] text-[#72F2B4]'
                              : 'bg-white/5 border border-white/10 text-neutral-200 hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 shrink-0 ${saved ? 'fill-current' : ''}`} />
                          <span>{saved ? '저장됨' : '일정 저장'}</span>
                        </button>
                        {gig.sourceUrl && (
                          <a
                            href={gig.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-white/10 text-neutral-300 hover:text-white hover:border-white/30 text-xs font-medium transition-colors whitespace-nowrap min-h-[38px]"
                          >
                            <span>공식 공지</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Official Channels & Bands Directory */}
      <section aria-label="등록된 공식 채널 밴드 디렉토리">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              공식 채널 연동 아티스트
            </h2>
            <p className="text-xs text-neutral-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                총 <span className="font-mono-num tabular-nums text-neutral-200">{BANDS.length}</span>팀 연동 · 예정 공연 보유{' '}
                <span className="font-mono-num tabular-nums text-[#72F2B4]">{upcomingBandCount}</span>팀
              </span>
              <span aria-hidden="true" className="text-neutral-600">·</span>
              <button
                type="button"
                onClick={onOpenImageCredits}
                className="text-neutral-300 hover:text-[#72F2B4] underline underline-offset-4 transition-colors"
              >
                아티스트 사진 출처 · 저작권 안내
              </button>
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-[#1E1E1E] border border-white/10 p-1 rounded-xl self-start">
            {[
              { id: 'all' as const, label: `전체 (${BANDS.length})` },
              { id: 'upcoming' as const, label: `예정 공연 (${upcomingBandCount})` },
              { id: 'none' as const, label: `일정 없음 (${BANDS.length - upcomingBandCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setArtistFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap font-mono-num tabular-nums ${
                  artistFilter === tab.id
                    ? 'bg-[#088F8F] text-white'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBands.map((band) => {
            const count = GIGS.filter((g) => g.bandId === band.id).length;
            const isFollowed = followedBands.includes(band.name);
            return (
              <div
                key={band.id}
                className="bg-[#1E1E1E] border border-white/10 hover:border-[#088F8F]/70 rounded-2xl p-4 flex items-center gap-3 transition-colors group"
              >
                <button
                  type="button"
                  onClick={() => onSelectBand(band.name)}
                  className="flex items-center gap-3.5 text-left flex-1 min-w-0"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-white/10">
                    <SmartImage
                      src={band.imageUrl}
                      alt={band.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-white truncate group-hover:text-[#72F2B4] transition-colors">
                        {band.name}
                      </p>
                    </div>
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {band.officialLabel}
                    </p>
                    <p
                      className={`text-xs font-mono-num tabular-nums mt-1.5 ${
                        count > 0 ? 'text-[#088F8F]' : 'text-neutral-500'
                      }`}
                    >
                      {count > 0 ? `예정 공연 ${count}건` : '예정된 공연 없음'}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFollow(band.name)}
                    aria-label={isFollowed ? `${band.name} 팔로우 해제` : `${band.name} 팔로우`}
                    aria-pressed={isFollowed}
                    className={`p-2 rounded-lg transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center ${
                      isFollowed
                        ? 'text-[#72F2B4] bg-[#72F2B4]/10 hover:bg-[#72F2B4]/20'
                        : 'text-neutral-500 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFollowed ? 'fill-current' : ''}`} />
                  </button>
                  {band.officialUrl && (
                    <a
                      href={band.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${band.name} 공식 채널 열기`}
                      className="p-2 rounded-lg text-neutral-500 hover:text-white hover:bg-white/5 shrink-0 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
