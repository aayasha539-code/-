import { FormEvent, useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { BANDS, TRENDING_BAND_NAMES } from '../data/gigs';

interface HeroSearchProps {
  query: string;
  isCompact: boolean;
  onSearchSubmit: (keyword: string) => void;
  onClearSearch: () => void;
}

export function HeroSearch({
  query,
  isCompact,
  onSearchSubmit,
  onClearSearch,
}: HeroSearchProps) {
  const [inputValue, setInputValue] = useState(query);
  const [isFocused, setIsFocused] = useState(false);

  const suggestions = useMemo(() => {
    const trimmed = inputValue.trim().toLowerCase();
    if (!trimmed || trimmed === query.toLowerCase()) return [];
    const clean = trimmed.replace(/^#/, '');
    return BANDS.filter(
      (b) =>
        b.name.toLowerCase().includes(clean) ||
        b.englishName.toLowerCase().includes(clean) ||
        b.officialLabel.toLowerCase().includes(clean) ||
        b.moodTags.some((t) => t.toLowerCase().includes(clean)) ||
        b.genres.some((g) => g.toLowerCase().includes(clean))
    ).slice(0, 6);
  }, [inputValue, query]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setIsFocused(false);
    onSearchSubmit(trimmed);
  };

  const handleQuickSelect = (bandName: string) => {
    setInputValue(bandName);
    setIsFocused(false);
    onSearchSubmit(bandName);
  };

  const handleReset = () => {
    setInputValue('');
    setIsFocused(false);
    onClearSearch();
  };

  return (
    <section
      className={`w-full max-w-3xl mx-auto text-center transition-all duration-300 ${
        isCompact ? 'pt-4 pb-6' : 'pt-8 sm:pt-14 pb-10'
      }`}
    >
      {!isCompact && (
        <h1 className="text-3xl sm:text-5xl md:text-[54px] font-extrabold text-white mb-6 tracking-tight leading-[1.18] text-balance">
          어떤{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#088F8F] to-[#72F2B4]">
            밴드
          </span>
          의 무대를
          <br />
          기다리고 계신가요?
        </h1>
      )}

      <form onSubmit={handleSubmit} className="relative w-full">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputValue}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 160)}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="밴드 이름이나 무드 태그 검색 (예: 실리카겔, #그루브있는)"
            aria-label="밴드 이름 또는 무드 태그 검색"
            className={`w-full bg-[#1E1E1E] border text-white rounded-full pl-6 sm:pl-8 pr-28 focus:outline-none transition-colors placeholder-neutral-500 ${
              isCompact ? 'py-3.5 text-base' : 'py-4 sm:py-5 text-base sm:text-lg'
            } ${
              isFocused
                ? 'border-[#088F8F]'
                : 'border-white/15 hover:border-white/30'
            }`}
          />

          <div className="absolute right-2 flex items-center gap-1">
            {inputValue && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="검색어 지우기"
                className="p-2 text-neutral-400 hover:text-white rounded-full transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="공연 검색"
              className={`bg-[#088F8F] hover:bg-[#067272] text-white rounded-full flex items-center justify-center transition-colors shadow-md focus-visible:outline-2 focus-visible:outline-[#72F2B4] ${
                isCompact ? 'w-11 h-11 min-w-[44px] min-h-[44px]' : 'w-12 h-12 min-w-[48px] min-h-[48px]'
              }`}
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Autocomplete dropdown */}
        {isFocused && inputValue.trim().length > 0 && inputValue.trim().toLowerCase() !== query.trim().toLowerCase() && (
          <div className="absolute left-0 right-0 mt-2 bg-[#1E1E1E] border border-white/15 rounded-2xl overflow-hidden shadow-2xl z-30 text-left">
            {suggestions.length > 0 ? (
              suggestions.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  onMouseDown={() => handleQuickSelect(band.name)}
                  className="w-full px-5 py-3 min-h-[48px] flex items-center justify-between gap-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-white">{band.name}</span>
                    <span className="text-xs text-neutral-400 ml-2">
                      {band.englishName}
                    </span>
                  </div>
                  <span className="text-xs text-neutral-400 truncate">
                    {band.genres.join(' · ')}
                  </span>
                </button>
              ))
            ) : (
              <div className="px-5 py-3.5 text-xs text-neutral-400">
                &lsquo;{inputValue.trim()}&rsquo;과(와) 일치하는 등록된 밴드가 없습니다.
              </div>
            )}
          </div>
        )}
      </form>

      {isCompact ? (
        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-neutral-400">
          <span>
            검색 결과: <strong className="text-white font-semibold">{query}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-[#72F2B4] hover:underline font-medium px-2 min-h-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>전체 공연 홈으로</span>
          </button>
        </div>
      ) : (
        <div className="mt-7">
          <p className="text-neutral-400 text-xs sm:text-sm mb-3">
            실시간 인기 검색 밴드
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {TRENDING_BAND_NAMES.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => handleQuickSelect(name)}
                className="px-4 py-2.5 rounded-full bg-[#1E1E1E] border border-white/10 text-neutral-200 hover:text-[#F2B441] hover:border-[#F2B441]/60 text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                # {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
