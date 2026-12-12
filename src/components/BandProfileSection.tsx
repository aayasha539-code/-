import {
  Bookmark,
  CalendarOff,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  Plus,
  SearchX,
} from 'lucide-react';
import {
  BANDS,
  FESTIVAL_BANNER_IMAGE,
  getUniqueEvents,
  GIGS,
  IMAGE_SOURCES,
  SCHEDULE_UPDATED_AT,
  TRENDING_BAND_NAMES,
} from '../data/gigs';
import { Band, Gig } from '../types/gig';
import { SmartImage } from './SmartImage';

interface BandProfileSectionProps {
  query: string;
  followedBands: string[];
  savedGigKeys: string[];
  onToggleFollow: (bandName: string) => void;
  onToggleSaveGig: (gig: Gig) => void;
  onSelectBand: (bandName: string) => void;
  onClearSearch: () => void;
}

export function BandProfileSection({
  query,
  followedBands,
  savedGigKeys,
  onToggleFollow,
  onToggleSaveGig,
  onSelectBand,
  onClearSearch,
}: BandProfileSectionProps) {
  const trimmedQuery = query.trim();
  const normalized = trimmedQuery.toLowerCase();
  const cleanTag = normalized.replace(/^#/, '');
  const isTagSearch = trimmedQuery.startsWith('#');

  const matchedBand: Band | undefined = !isTagSearch
    ? BANDS.find(
        (b) =>
          b.name.toLowerCase() === normalized ||
          b.englishName.toLowerCase() === normalized ||
          b.officialLabel.toLowerCase() === normalized
      ) ??
      BANDS.find(
        (b) =>
          b.name.toLowerCase().includes(normalized) ||
          b.englishName.toLowerCase().includes(normalized) ||
          b.officialLabel.toLowerCase().includes(normalized)
      )
    : undefined;

  const matchedGigs: Gig[] = matchedBand
    ? GIGS.filter((g) => g.bandId === matchedBand.id).sort((a, b) =>
        a.date.localeCompare(b.date)
      )
    : getUniqueEvents(
        GIGS.filter(
          (g) =>
            g.bandName.toLowerCase().includes(cleanTag) ||
            g.title.toLowerCase().includes(cleanTag) ||
            g.venue.toLowerCase().includes(cleanTag) ||
            g.city.toLowerCase().includes(cleanTag) ||
            g.moodTags.some((t) => t.toLowerCase().includes(cleanTag))
        )
      );

  const matchingTagBands = isTagSearch
    ? BANDS.filter((b) =>
        b.moodTags.some((t) => t.toLowerCase().includes(cleanTag))
      )
    : [];

  // No matching band AND no matching gigs/tags -> explicit "Band not found" state
  if (
    (!isTagSearch && !matchedBand && matchedGigs.length === 0) ||
    (isTagSearch && matchingTagBands.length === 0 && matchedGigs.length === 0)
  ) {
    return (
      <section className="w-full max-w-3xl mx-auto pb-16">
        <div
          role="status"
          className="bg-[#1E1E1E] border border-white/10 rounded-3xl p-8 sm:p-12 text-center"
        >
          <div className="w-14 h-14 rounded-full bg-white/5 text-neutral-400 flex items-center justify-center mx-auto mb-5">
            <SearchX className="w-7 h-7" />
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white mb-2.5">
            {isTagSearch
              ? `'${trimmedQuery}' 태그에 해당하는 밴드가 없습니다`
              : `'${trimmedQuery}'은(는) 등록되지 않은 밴드입니다`}
          </h2>

          <p className="text-sm text-neutral-400 max-w-md mx-auto leading-relaxed mb-7">
            {isTagSearch
              ? '다른 무드 태그나 밴드 이름으로 다시 검색해 보세요.'
              : `현재 등록된 ${BANDS.length}개 밴드 목록에서 '${trimmedQuery}'을(를) 찾을 수 없습니다. 밴드 이름을 다시 확인하거나 아래 등록된 밴드를 선택해 보세요.`}
          </p>

          <div className="mb-7">
            <p className="text-xs text-neutral-500 mb-3">등록된 추천 밴드</p>
            <div className="flex flex-wrap justify-center gap-2">
              {TRENDING_BAND_NAMES.map((bandName) => (
                <button
                  key={bandName}
                  type="button"
                  onClick={() => onSelectBand(bandName)}
                  className="px-4 py-2.5 rounded-full bg-[#121212] border border-white/10 text-neutral-200 hover:text-[#72F2B4] hover:border-[#72F2B4]/60 text-xs font-medium transition-colors min-h-[44px]"
                >
                  {bandName}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClearSearch}
            className="px-6 py-3 rounded-xl bg-[#088F8F] hover:bg-[#067272] text-white text-sm font-semibold transition-colors min-h-[44px]"
          >
            전체 공연 일정으로 돌아가기
          </button>
        </div>
      </section>
    );
  }

  const displayBand: Band = matchedBand ?? {
    id: `custom-${cleanTag}`,
    name: trimmedQuery.replace(/^#/, ''),
    englishName: isTagSearch ? 'Mood & Tag Search' : 'Schedule Search',
    genres: isTagSearch ? ['무드 태그 검색'] : ['공연장 · 공연명 검색'],
    moodTags: [cleanTag],
    origin: '대한민국',
    bio: isTagSearch
      ? `'#${cleanTag}' 무드 태그와 어울리는 밴드와 다가오는 공연 일정을 모았습니다.`
      : `'${trimmedQuery}' 키워드와 일치하는 확정 공연 일정입니다.`,
    members: '',
    representativeTracks: [],
    imageUrl: FESTIVAL_BANNER_IMAGE,
    imageSource: IMAGE_SOURCES.GENERATED_BANNER.source,
    imageLicenseNote: IMAGE_SOURCES.GENERATED_BANNER.licenseNote,
    officialUrl: '',
    officialLabel: '',
  };

  const isFollowed = followedBands.includes(displayBand.name);
  const isSaved = (gig: Gig) =>
    savedGigKeys.includes(gig.sharedEventKey ?? gig.id) || savedGigKeys.includes(gig.id);

  return (
    <section className="w-full max-w-4xl mx-auto pb-16 space-y-10">
      {/* Band Profile Card (only for registered bands or tag searches) */}
      {matchedBand ? (
        <div className="bg-[#1E1E1E] border border-white/10 rounded-3xl p-6 sm:p-9 flex flex-col sm:flex-row items-center sm:items-start gap-7">
          <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-full overflow-hidden border border-white/15 shrink-0 bg-[#121212]">
            <SmartImage
              src={displayBand.imageUrl}
              alt={`${displayBand.name} 공식 아티스트 사진`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {displayBand.name}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  {displayBand.englishName}
                  <span aria-hidden="true" className="mx-2">·</span>
                  {displayBand.genres.join(' · ')}
                  <span aria-hidden="true" className="mx-2">·</span>
                  {displayBand.origin}
                </p>
              </div>

              <div className="flex items-center justify-center sm:justify-end gap-2 shrink-0">
                {displayBand.officialUrl && (
                  <a
                    href={displayBand.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/15 text-neutral-200 hover:text-white hover:border-white/35 text-xs font-medium transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    <span>{displayBand.officialLabel || '공식 채널'}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onToggleFollow(displayBand.name)}
                  className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#72F2B4] ${
                    isFollowed
                      ? 'bg-[#72F2B4] text-[#121212]'
                      : 'border border-[#72F2B4] text-[#72F2B4] hover:bg-[#72F2B4]/10'
                  }`}
                >
                  {isFollowed ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>팔로잉</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>팔로우</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl mb-4">
              {displayBand.bio}
            </p>

            <div className="text-xs text-neutral-400 space-y-1">
              <p>
                <span className="text-neutral-500">구성</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="text-neutral-300">{displayBand.members}</span>
              </p>
              <p>
                <span className="text-neutral-500">대표곡</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="text-neutral-300">
                  {displayBand.representativeTracks.join(' · ')}
                </span>
              </p>
              <p>
                <span className="text-neutral-500">사진 출처</span>
                <span aria-hidden="true" className="mx-2">·</span>
                <span className="text-neutral-400">{displayBand.imageSource}</span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#1E1E1E] border border-white/10 rounded-3xl p-6 sm:p-7">
          <p className="text-xs font-semibold text-[#72F2B4] mb-1">
            {isTagSearch ? '무드 태그 검색 결과' : '공연명 · 공연장 검색 결과'}
          </p>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            {trimmedQuery}
          </h2>
          <p className="text-sm text-neutral-400 mt-1.5">{displayBand.bio}</p>
        </div>
      )}

      {/* Matching Bands Strip when searching by tag */}
      {isTagSearch && matchingTagBands.length > 0 && (
        <div>
          <h3 className="text-lg font-bold text-white mb-4">관련 아티스트</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {matchingTagBands.map((band) => (
              <button
                key={band.id}
                type="button"
                onClick={() => onSelectBand(band.name)}
                className="bg-[#1E1E1E] border border-white/10 hover:border-[#088F8F]/70 rounded-2xl p-4 flex items-center gap-4 text-left transition-colors"
              >
                <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
                  <SmartImage
                    src={band.imageUrl}
                    alt={band.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{band.name}</p>
                  <p className="text-xs text-neutral-400 truncate">
                    {band.genres.join(' · ')}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Schedule List */}
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            다가오는 공연 · 예매 오픈 일정
          </h3>
          <span className="text-xs text-neutral-400 font-mono-num tabular-nums">
            {SCHEDULE_UPDATED_AT} · 총 {matchedGigs.length}건
          </span>
        </div>

        {matchedGigs.length === 0 ? (
          <div
            role="status"
            className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-8 sm:p-10 text-center"
          >
            <div className="w-12 h-12 rounded-full bg-white/5 text-neutral-400 flex items-center justify-center mx-auto mb-4">
              <CalendarOff className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">
              다가오는 공연 일정이 없습니다
            </h4>
            <p className="text-sm text-neutral-400 max-w-lg mx-auto leading-relaxed mb-6">
              {displayBand.recentNote
                ? displayBand.recentNote
                : isTagSearch
                ? `'#${cleanTag}' 태그에 해당하는 예정된 공연이 현재 없습니다.`
                : `${displayBand.name}의 현재 확정된 단독 콘서트 및 페스티벌 일정이 없습니다.`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {displayBand.officialUrl && (
                <a
                  href={displayBand.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#088F8F] hover:bg-[#067272] text-white text-sm font-semibold transition-colors min-h-[44px]"
                >
                  <span>공식 채널에서 최신 공지 확인</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              )}
              {!isTagSearch && (
                <button
                  type="button"
                  onClick={() => onToggleFollow(displayBand.name)}
                  className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] ${
                    isFollowed
                      ? 'bg-[#72F2B4] text-[#121212]'
                      : 'border border-[#72F2B4]/60 text-[#72F2B4] hover:bg-[#72F2B4]/10'
                  }`}
                >
                  {isFollowed ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>관심 밴드 등록됨</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>관심 밴드 등록</span>
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onClearSearch}
                className="px-5 py-2.5 rounded-xl border border-white/15 text-neutral-200 hover:text-white hover:border-white/30 text-sm font-medium transition-colors min-h-[44px]"
              >
                다른 공연 둘러보기
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {matchedGigs.map((gig) => {
              const isFestival = gig.type === 'festival';
              const isUpcomingOpen = gig.ticketOpenStatus === 'upcoming';
              const saved = isSaved(gig);

              return (
                <div
                  key={gig.id}
                  className="bg-[#1E1E1E] border border-white/10 hover:border-[#088F8F]/60 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-8 flex-1 min-w-0 w-full">
                    <div className="w-44 shrink-0">
                      <p
                        className={`text-base sm:text-lg font-bold font-mono-num tabular-nums ${
                          isFestival ? 'text-[#F2B441]' : 'text-[#088F8F]'
                        }`}
                      >
                        {gig.displayDate}
                      </p>
                      <p className="text-xs sm:text-sm text-neutral-400 font-mono-num tabular-nums mt-0.5">
                        {gig.time}
                      </p>
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="text-xs font-medium text-neutral-400">
                          {gig.bandName}
                        </span>
                        <span aria-hidden="true" className="text-neutral-600 text-xs">·</span>
                        <span
                          className={`text-xs font-semibold ${
                            isFestival ? 'text-[#F2B441]' : 'text-[#72F2B4]'
                          }`}
                        >
                          {isFestival ? '페스티벌 · 합동' : gig.type === 'club' ? '소극장 · 클럽' : '단독 콘서트'}
                        </span>
                        <span aria-hidden="true" className="text-neutral-600 text-xs">·</span>
                        <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                          <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                          {gig.venue}
                        </span>
                      </div>

                      <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                        {gig.title}
                      </h4>

                      {gig.lineup && gig.lineup.length > 0 && (
                        <p className="text-xs text-neutral-400 truncate">
                          출연: {gig.lineup.join(' · ')}
                        </p>
                      )}

                      {/* Ticket Open Schedule Info Box */}
                      <div className="bg-[#121212] border border-white/10 rounded-xl px-3.5 py-2.5 inline-flex flex-col gap-0.5 max-w-full">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isUpcomingOpen
                                ? 'text-[#F2B441]'
                                : gig.ticketOpenStatus === 'tba'
                                ? 'text-neutral-300'
                                : 'text-[#72F2B4]'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {isUpcomingOpen
                                ? '예매 오픈 예정'
                                : gig.ticketOpenStatus === 'tba'
                                ? '오픈 일정 추후 공지'
                                : '예매 진행 중'}
                            </span>
                          </span>
                          <span aria-hidden="true" className="text-neutral-600">·</span>
                          <span className="text-white font-semibold font-mono-num tabular-nums">
                            {gig.ticketOpenAt}
                          </span>
                          <span aria-hidden="true" className="text-neutral-600">·</span>
                          <span className="text-neutral-300">{gig.ticketVendor}</span>
                        </div>
                        {gig.presaleNote && (
                          <p className="text-xs text-neutral-400">
                            {gig.presaleNote}
                          </p>
                        )}
                      </div>

                      <p className="text-xs text-neutral-500 font-mono-num tabular-nums">
                        출처 {gig.sourceLabel ?? gig.ticketVendor}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        {SCHEDULE_UPDATED_AT}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleSaveGig(gig)}
                      className={`flex-1 md:flex-none inline-flex items-center justify-center gap-2 font-semibold py-2.5 px-5 rounded-xl text-sm transition-colors whitespace-nowrap min-h-[44px] focus-visible:outline-2 focus-visible:outline-[#72F2B4] ${
                        saved
                          ? 'bg-[#72F2B4] text-[#121212]'
                          : 'bg-[#088F8F] hover:bg-[#067272] text-white'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 shrink-0 ${saved ? 'fill-current' : ''}`} />
                      <span>{saved ? '저장됨' : '일정 저장'}</span>
                    </button>

                    {gig.sourceUrl && (
                      <a
                        href={gig.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-white/15 text-neutral-200 hover:text-white hover:border-white/35 text-xs font-medium transition-colors whitespace-nowrap min-h-[44px]"
                      >
                        <span>공식 공지</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
