import { useMemo, useState } from 'react';
import { ExternalLink, Heart, Search, X } from 'lucide-react';
import { BANDS, GIGS, SCHEDULE_UPDATED_AT } from '../data/gigs';
import { SmartImage } from './SmartImage';

interface ArtistsViewProps {
  followedBands: string[];
  onSelectBand: (bandName: string) => void;
  onToggleFollow: (bandName: string) => void;
  onOpenImageCredits: () => void;
}

type ArtistFilter = 'all' | 'upcoming' | 'following' | 'none';

export function ArtistsView({
  followedBands,
  onSelectBand,
  onToggleFollow,
  onOpenImageCredits,
}: ArtistsViewProps) {
  const [artistFilter, setArtistFilter] = useState<ArtistFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const gigCountByBandId = useMemo(() => {
    const map = new Map<string, number>();
    for (const gig of GIGS) {
      map.set(gig.bandId, (map.get(gig.bandId) ?? 0) + 1);
    }
    return map;
  }, []);

  const upcomingBandCount = useMemo(
    () => BANDS.filter((b) => (gigCountByBandId.get(b.id) ?? 0) > 0).length,
    [gigCountByBandId]
  );

  const followingCount = useMemo(
    () => BANDS.filter((b) => followedBands.includes(b.name)).length,
    [followedBands]
  );

  const filteredBands = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return BANDS.filter((band) => {
      const count = gigCountByBandId.get(band.id) ?? 0;
      const isFollowed = followedBands.includes(band.name);

      if (artistFilter === 'upcoming' && count === 0) return false;
      if (artistFilter === 'none' && count > 0) return false;
      if (artistFilter === 'following' && !isFollowed) return false;

      if (!keyword) return true;
      return (
        band.name.toLowerCase().includes(keyword) ||
        band.englishName.toLowerCase().includes(keyword) ||
        band.officialLabel.toLowerCase().includes(keyword) ||
        band.genres.some((g) => g.toLowerCase().includes(keyword)) ||
        band.moodTags.some((t) => t.toLowerCase().includes(keyword))
      );
    });
  }, [artistFilter, followedBands, gigCountByBandId, searchTerm]);

  const filterTabs: { id: ArtistFilter; label: string }[] = [
    { id: 'all', label: `전체 (${BANDS.length})` },
    { id: 'upcoming', label: `예정 공연 (${upcomingBandCount})` },
    { id: 'following', label: `팔로잉 (${followingCount})` },
    { id: 'none', label: `일정 없음 (${BANDS.length - upcomingBandCount})` },
  ];

  return (
    <section
      className="w-full max-w-6xl mx-auto pt-8 pb-16 space-y-8"
      aria-label="공식 채널 연동 아티스트"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            공식 채널 연동 아티스트
          </h1>
          <p className="text-sm text-neutral-400 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono-num tabular-nums">{SCHEDULE_UPDATED_AT}</span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <span>
              총 <span className="font-mono-num tabular-nums text-neutral-200">{BANDS.length}</span>팀 연동 · 예정 공연 보유{' '}
              <span className="font-mono-num tabular-nums text-[#72F2B4]">{upcomingBandCount}</span>팀
            </span>
            <span aria-hidden="true" className="text-neutral-600">·</span>
            <button
              type="button"
              onClick={onOpenImageCredits}
              className="text-neutral-300 hover:text-[#72F2B4] underline underline-offset-4 transition-colors inline-flex items-center min-h-[44px] sm:min-h-0"
            >
              아티스트 사진 출처 · 저작권 안내
            </button>
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="아티스트 이름 · 장르 · 계정 검색"
            aria-label="아티스트 목록 내 검색"
            className="w-full bg-[#1E1E1E] border border-white/15 focus:border-[#088F8F] rounded-xl pl-10 pr-11 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors min-h-[44px]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="아티스트 검색어 지우기"
              className="absolute right-0.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1.5 bg-[#1E1E1E] border border-white/10 p-1 rounded-xl"
          role="tablist"
          aria-label="아티스트 상태 필터"
        >
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={artistFilter === tab.id}
              onClick={() => setArtistFilter(tab.id)}
              className={`px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap font-mono-num tabular-nums min-h-[44px] ${
                artistFilter === tab.id
                  ? 'bg-[#088F8F] text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-neutral-400 font-mono-num tabular-nums">
          표시 중 {filteredBands.length}팀
        </p>
      </div>

      {filteredBands.length === 0 ? (
        <div className="bg-[#1E1E1E] border border-white/10 rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-white mb-2">
            조건에 맞는 아티스트가 없습니다
          </p>
          <p className="text-sm text-neutral-400 mb-5">
            {searchTerm.trim()
              ? `'${searchTerm.trim()}'과(와) 일치하는 연동 아티스트를 찾지 못했습니다.`
              : '선택한 필터에 해당하는 아티스트가 아직 없습니다.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setArtistFilter('all');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#088F8F] hover:bg-[#067272] text-white text-sm font-semibold transition-colors min-h-[44px]"
          >
            전체 아티스트 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBands.map((band) => {
            const count = gigCountByBandId.get(band.id) ?? 0;
            const isFollowed = followedBands.includes(band.name);
            return (
              <div
                key={band.id}
                className="bg-[#1E1E1E] border border-white/10 hover:border-[#088F8F]/70 rounded-2xl p-4 flex items-center gap-3 transition-colors group"
              >
                <button
                  type="button"
                  onClick={() => onSelectBand(band.name)}
                  className="flex items-center gap-3.5 text-left flex-1 min-w-0 min-h-[44px]"
                >
                  <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-white/10 bg-[#121212]">
                    <SmartImage
                      src={band.imageUrl}
                      alt={band.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white truncate group-hover:text-[#72F2B4] transition-colors">
                      {band.name}
                    </p>
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {band.genres.slice(0, 2).join(' · ')}
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      {band.officialLabel}
                    </p>
                    <p
                      className={`text-xs font-mono-num tabular-nums mt-1.5 ${
                        count > 0 ? 'text-[#72F2B4]' : 'text-neutral-500'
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
                    className={`p-2.5 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center ${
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
                      className="p-2.5 rounded-lg text-neutral-500 hover:text-white hover:bg-white/5 shrink-0 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
