import { useMemo } from 'react';
import { Bookmark, Calendar, Clock, ExternalLink, MapPin, Trash2 } from 'lucide-react';
import { BANDS, getUniqueEvents, GIGS, SCHEDULE_UPDATED_AT } from '../data/gigs';
import { Gig } from '../types/gig';
import { SmartImage } from './SmartImage';

interface SavedSchedulesViewProps {
  savedGigKeys: string[];
  followedBands: string[];
  onToggleSaveGig: (gig: Gig) => void;
  onSelectBand: (bandName: string) => void;
  onToggleFollow: (bandName: string) => void;
  onExploreGigs: () => void;
}

export function SavedSchedulesView({
  savedGigKeys,
  followedBands,
  onToggleSaveGig,
  onSelectBand,
  onToggleFollow,
  onExploreGigs,
}: SavedSchedulesViewProps) {
  const savedGigs = useMemo(() => {
    const unique = getUniqueEvents(GIGS);
    return unique.filter(
      (gig) =>
        savedGigKeys.includes(gig.sharedEventKey ?? gig.id) ||
        savedGigKeys.includes(gig.id)
    );
  }, [savedGigKeys]);

  return (
    <section className="w-full max-w-5xl mx-auto pt-8 pb-16 space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            관심 일정
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            {SCHEDULE_UPDATED_AT} · 저장해 둔 공연의 예매 오픈 일시와 팔로우한 밴드의 새 공연 소식을 모아 확인하세요.
          </p>
        </div>
        <div className="text-sm text-neutral-300 font-mono-num tabular-nums">
          저장한 일정 <strong className="text-[#72F2B4]">{savedGigs.length}</strong>건
          <span aria-hidden="true" className="mx-2 text-neutral-600">·</span>
          팔로잉 밴드 <strong className="text-[#F2B441]">{followedBands.length}</strong>팀
        </div>
      </div>

      {/* Saved Schedules */}
      <div>
        <h2 className="text-xl font-bold text-white mb-5">저장한 공연 · 예매 오픈 일정</h2>

        {savedGigs.length === 0 ? (
          <div className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-10 text-center">
            <Bookmark className="w-10 h-10 text-neutral-500 mx-auto mb-3" />
            <p className="text-base font-semibold text-white mb-1">
              아직 저장한 공연 일정이 없습니다
            </p>
            <p className="text-sm text-neutral-400 mb-6">
              놓치고 싶지 않은 공연의 일정 저장 버튼을 눌러 예매 오픈 날짜를 챙겨보세요.
            </p>
            <button
              type="button"
              onClick={onExploreGigs}
              className="px-6 py-3 rounded-xl bg-[#088F8F] hover:bg-[#067272] text-white text-sm font-semibold transition-colors min-h-[44px]"
            >
              공연 일정 둘러보기
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {savedGigs.map((gig) => {
              const isUpcomingOpen = gig.ticketOpenStatus === 'upcoming';
              const displayArtist =
                gig.sharedEventKey && gig.lineup
                  ? gig.lineup.slice(0, 3).join(' · ') + (gig.lineup.length > 3 ? ' 외' : '')
                  : gig.bandName;

              return (
                <article
                  key={gig.id}
                  className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6"
                >
                  <div className="flex flex-col sm:flex-row gap-5 flex-1 min-w-0">
                    <div className="w-full sm:w-28 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden shrink-0 bg-[#121212]">
                      <SmartImage
                        src={gig.posterImage}
                        alt={gig.title}
                        className="w-full h-full object-cover object-[center_22%]"
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectBand(gig.bandName)}
                          className="text-xs font-semibold text-[#72F2B4] hover:underline mb-1 block text-left"
                        >
                          {displayArtist}
                        </button>
                        <h3 className="text-lg font-bold text-white leading-snug">
                          {gig.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-neutral-300">
                        <span className="inline-flex items-center gap-1.5 font-mono-num tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#088F8F]" />
                          {gig.displayDate} · {gig.time}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#088F8F]" />
                          {gig.venue}
                        </span>
                      </div>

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
                          <p className="text-xs text-neutral-400">{gig.presaleNote}</p>
                        )}
                      </div>

                      <p className="text-xs text-neutral-500 font-mono-num tabular-nums">
                        출처 {gig.sourceLabel ?? gig.ticketVendor}
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        {SCHEDULE_UPDATED_AT}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col gap-2.5 shrink-0">
                    {gig.sourceUrl && (
                      <a
                        href={gig.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#088F8F] hover:bg-[#067272] text-white text-xs font-semibold transition-colors min-h-[44px] whitespace-nowrap"
                      >
                        <span>공식 공지 확인</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleSaveGig(gig)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/15 text-neutral-300 hover:text-white hover:border-white/30 text-xs font-medium transition-colors min-h-[44px] whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>저장 해제</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Followed Bands */}
      <div>
        <h2 className="text-xl font-bold text-white mb-5">팔로잉 밴드</h2>
        {followedBands.length === 0 ? (
          <div className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-6 text-sm text-neutral-400">
            아직 팔로우한 밴드가 없습니다. 밴드 프로필에서 + 팔로우를 눌러 관심 밴드를 관리해 보세요.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {followedBands.map((bandName) => {
              const info = BANDS.find((b) => b.name === bandName);
              const upcomingCount = info
                ? GIGS.filter((g) => g.bandId === info.id).length
                : 0;

              return (
                <div
                  key={bandName}
                  className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBand(bandName)}
                    className="flex items-center gap-3.5 text-left min-w-0 flex-1 group"
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 bg-[#121212]">
                      <SmartImage
                        src={info?.imageUrl ?? ''}
                        alt={bandName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate group-hover:text-[#72F2B4] transition-colors">
                        {bandName}
                      </p>
                      <p className="text-xs text-neutral-400 truncate font-mono-num tabular-nums">
                        {upcomingCount > 0 ? `예정 공연 ${upcomingCount}건` : '예정된 공연 없음'}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFollow(bandName)}
                    className="px-4 py-2 rounded-lg border border-white/15 text-xs text-neutral-300 hover:text-white shrink-0 min-h-[44px]"
                  >
                    해제
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
