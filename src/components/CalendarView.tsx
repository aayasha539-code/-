import { useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Clock, ExternalLink, MapPin } from 'lucide-react';
import { getUniqueEvents, GIGS, SCHEDULE_UPDATED_AT } from '../data/gigs';
import { Gig } from '../types/gig';

interface CalendarViewProps {
  savedGigKeys: string[];
  onToggleSaveGig: (gig: Gig) => void;
  onSelectBand: (bandName: string) => void;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function CalendarView({
  savedGigKeys,
  onToggleSaveGig,
  onSelectBand,
}: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState<{ year: number; month: number }>({
    year: 2026,
    month: 12,
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { year, month } = currentMonth;
  const monthPrefix = `${year}-${String(month).padStart(2, '0')}`;

  const handlePrevMonth = () => {
    setSelectedDate(null);
    setCurrentMonth((prev) =>
      prev.month === 1
        ? { year: prev.year - 1, month: 12 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const handleNextMonth = () => {
    setSelectedDate(null);
    setCurrentMonth((prev) =>
      prev.month === 12
        ? { year: prev.year + 1, month: 1 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  const uniqueGigs = useMemo(() => getUniqueEvents(GIGS), []);

  const isSaved = (gig: Gig) =>
    savedGigKeys.includes(gig.sharedEventKey ?? gig.id) || savedGigKeys.includes(gig.id);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [year, month]);

  const gigsByDate = useMemo(() => {
    const map: Record<string, Gig[]> = {};
    for (const gig of uniqueGigs) {
      const activeDates = gig.dates && gig.dates.length > 0 ? gig.dates : [gig.date];
      for (const d of activeDates) {
        if (!map[d]) map[d] = [];
        map[d].push(gig);
      }
    }
    return map;
  }, [uniqueGigs]);

  const monthGigs = useMemo(() => {
    return uniqueGigs.filter((gig) => {
      const activeDates = gig.dates && gig.dates.length > 0 ? gig.dates : [gig.date];
      return activeDates.some((d) => d.startsWith(monthPrefix));
    });
  }, [uniqueGigs, monthPrefix]);

  const visibleGigs = useMemo(() => {
    if (selectedDate && selectedDate.startsWith(monthPrefix)) {
      return gigsByDate[selectedDate] ?? [];
    }
    return monthGigs;
  }, [selectedDate, monthPrefix, gigsByDate, monthGigs]);

  return (
    <section className="w-full max-w-6xl mx-auto pt-8 pb-16">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">
          공연 캘린더
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          {SCHEDULE_UPDATED_AT} · 날짜별 공연 일정과 티켓 예매 오픈 일시를 한눈에 확인하세요.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Monthly Grid */}
        <div className="lg:col-span-7 bg-[#1E1E1E] border border-white/10 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="이전 달"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-white/10 hover:border-white/25 hover:bg-white/5 text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-bold text-white font-mono-num tabular-nums tracking-tight">
              {year}년 {month}월
            </h2>

            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="다음 달"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border border-white/10 hover:border-white/25 hover:bg-white/5 text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-3 text-center">
            {WEEKDAYS.map((day, idx) => (
              <div
                key={day}
                className={`text-xs font-semibold py-2 ${
                  idx === 0 ? 'text-[#F2B441]' : idx === 6 ? 'text-[#72F2B4]' : 'text-neutral-400'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }
              const dateStr = `${monthPrefix}-${String(day).padStart(2, '0')}`;
              const dayGigs = gigsByDate[dateStr] ?? [];
              const isSelected = selectedDate === dateStr;
              const isToday = dateStr === '2026-11-27';
              const hasFestival = dayGigs.some((g) => g.type === 'festival');

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() =>
                    setSelectedDate((prev) => (prev === dateStr ? null : dateStr))
                  }
                  className={`min-h-[48px] sm:aspect-square rounded-xl p-1 flex flex-col items-center justify-between border transition-colors ${
                    isSelected
                      ? 'bg-[#088F8F]/25 border-[#088F8F] text-white'
                      : dayGigs.length > 0
                      ? 'bg-[#121212]/70 border-white/15 hover:border-[#088F8F]/60 text-white'
                      : 'bg-transparent border-transparent hover:bg-white/5 text-neutral-400'
                  }`}
                >
                  <span
                    className={`text-xs sm:text-sm font-mono-num tabular-nums ${
                      isToday ? 'text-[#72F2B4] font-bold underline underline-offset-4' : ''
                    }`}
                  >
                    {day}
                  </span>

                  {dayGigs.length > 0 ? (
                    <span
                      className={`text-xs font-medium px-1 rounded font-mono-num tabular-nums leading-tight ${
                        hasFestival
                          ? 'text-[#F2B441] bg-[#F2B441]/15'
                          : 'text-[#72F2B4] bg-[#088F8F]/25'
                      }`}
                    >
                      {dayGigs.length}건
                    </span>
                  ) : (
                    <span className="h-4" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
            <div className="flex items-center gap-4">
              <span>{month}월 공연 {monthGigs.length}건 예정</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F2B441]">페스티벌 · 합동 날짜 강조</span>
            </div>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="text-[#72F2B4] hover:underline font-medium min-h-[44px] px-2 inline-flex items-center"
              >
                선택 날짜 해제
              </button>
            )}
          </div>
        </div>

        {/* Schedule Detail Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold text-white">
              {selectedDate ? `${selectedDate} 공연 일정` : `${year}년 ${month}월 전체 일정`}
            </h2>
            <span className="text-xs text-neutral-400 font-mono-num tabular-nums">
              {visibleGigs.length}건
            </span>
          </div>

          {visibleGigs.length === 0 ? (
            <div className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-8 text-center">
              <p className="text-sm text-neutral-300 mb-3">
                선택한 날짜에는 등록된 공연이 없습니다.
              </p>
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="text-xs font-semibold text-[#72F2B4] hover:underline min-h-[44px] px-4 inline-flex items-center justify-center"
              >
                {month}월 전체 일정 보기
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleGigs.map((gig) => {
                const isUpcomingOpen = gig.ticketOpenStatus === 'upcoming';
                const saved = isSaved(gig);
                const displayArtist =
                  gig.sharedEventKey && gig.lineup
                    ? gig.lineup.slice(0, 4).join(' · ') + (gig.lineup.length > 4 ? ' 외' : '')
                    : gig.bandName;

                return (
                  <div
                    key={gig.id}
                    className="bg-[#1E1E1E] border border-white/10 hover:border-[#088F8F]/60 rounded-2xl p-5 transition-colors space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="text-xs font-mono-num tabular-nums font-semibold text-[#088F8F]">
                          {gig.displayDate}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            gig.type === 'festival' ? 'text-[#F2B441]' : 'text-neutral-400'
                          }`}
                        >
                          {gig.type === 'festival'
                            ? '페스티벌 · 합동'
                            : gig.type === 'club'
                            ? '소극장 · 클럽'
                            : '단독 콘서트'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectBand(gig.bandName)}
                        className="text-xs font-semibold text-[#72F2B4] hover:underline mb-1 block text-left"
                      >
                        {displayArtist}
                      </button>
                      <h3 className="text-base font-bold text-white mb-2">{gig.title}</h3>
                      <p className="text-xs text-neutral-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        <span>{gig.venue}</span>
                      </p>
                    </div>

                    <div className="bg-[#121212] border border-white/10 rounded-xl px-3.5 py-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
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
                        <span className="text-neutral-400 truncate">{gig.ticketVendor}</span>
                      </div>
                      <p className="text-xs font-semibold text-white font-mono-num tabular-nums">
                        {gig.ticketOpenAt}
                      </p>
                      {gig.presaleNote && (
                        <p className="text-xs text-neutral-400">{gig.presaleNote}</p>
                      )}
                    </div>

                    <p className="text-xs text-neutral-500 truncate font-mono-num tabular-nums">
                      출처 {gig.sourceLabel ?? gig.ticketVendor}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      {SCHEDULE_UPDATED_AT}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onToggleSaveGig(gig)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors min-h-[44px] ${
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
                          className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-lg border border-white/10 text-neutral-300 hover:text-white hover:border-white/30 text-xs font-medium transition-colors min-h-[44px]"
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
      </div>
    </section>
  );
}
