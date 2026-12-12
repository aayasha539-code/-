import { useEffect, useState } from 'react';
import { ArtistsView } from './components/ArtistsView';
import { BandProfileSection } from './components/BandProfileSection';
import { CalendarView } from './components/CalendarView';
import { DiscoverySection } from './components/DiscoverySection';
import { Header } from './components/Header';
import { HeroSearch } from './components/HeroSearch';
import { ImageCreditsModal } from './components/ImageCreditsModal';
import { SavedSchedulesView } from './components/SavedSchedulesView';
import { Toast, ToastMessage } from './components/Toast';
import { getUniqueEvents, GIGS, INITIAL_SAVED_GIG_IDS } from './data/gigs';
import { ActiveTab, Gig } from './types/gig';

const STORAGE_SAVED_KEY = 'gigtracker_saved_gigs_v1';
const STORAGE_FOLLOWS_KEY = 'gigtracker_follows_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [isImageCreditsOpen, setIsImageCreditsOpen] = useState(false);

  const [savedGigKeys, setSavedGigKeys] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SAVED_KEY);
      return saved ? (JSON.parse(saved) as string[]) : INITIAL_SAVED_GIG_IDS;
    } catch {
      return INITIAL_SAVED_GIG_IDS;
    }
  });

  const [followedBands, setFollowedBands] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FOLLOWS_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['실리카겔', '터치드'];
    } catch {
      return ['실리카겔', '터치드'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedGigKeys));
    } catch {
      // ignore storage errors
    }
  }, [savedGigKeys]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FOLLOWS_KEY, JSON.stringify(followedBands));
    } catch {
      // ignore storage errors
    }
  }, [followedBands]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (text: string, tone: 'mint' | 'amber' = 'mint') => {
    setToast({ id: Date.now(), text, tone });
  };

  const handleSearchSubmit = (keyword: string) => {
    setSearchQuery(keyword);
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetHome = () => {
    setSearchQuery('');
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFollow = (bandName: string) => {
    setFollowedBands((prev) => {
      const exists = prev.includes(bandName);
      if (exists) {
        notify(`${bandName} 팔로우를 해제했습니다.`, 'amber');
        return prev.filter((b) => b !== bandName);
      }
      notify(`${bandName}을(를) 관심 밴드로 등록했습니다.`);
      return [...prev, bandName];
    });
  };

  const handleToggleSaveGig = (gig: Gig) => {
    const key = gig.sharedEventKey ?? gig.id;
    setSavedGigKeys((prev) => {
      const exists = prev.includes(key) || prev.includes(gig.id);
      if (exists) {
        notify(`'${gig.title}' 일정을 관심 목록에서 해제했습니다.`, 'amber');
        return prev.filter((k) => k !== key && k !== gig.id);
      }
      notify(`'${gig.title}' 일정을 저장했습니다. (${gig.ticketOpenAt})`);
      return [key, ...prev];
    });
  };

  const uniqueSavedCount = getUniqueEvents(GIGS).filter(
    (gig) =>
      savedGigKeys.includes(gig.sharedEventKey ?? gig.id) ||
      savedGigKeys.includes(gig.id)
  ).length;

  const hasActiveSearch = activeTab === 'home' && searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#121212] text-[#F5F5F4]">
      <Header
        activeTab={activeTab}
        savedCount={uniqueSavedCount}
        onNavigate={(tab) => {
          setActiveTab(tab);
          if (tab !== 'home') setSearchQuery('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onResetHome={handleResetHome}
      />

      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8">
        {activeTab === 'home' && (
          <>
            <HeroSearch
              key={searchQuery}
              query={searchQuery}
              isCompact={hasActiveSearch}
              onSearchSubmit={handleSearchSubmit}
              onClearSearch={handleResetHome}
            />

            {hasActiveSearch ? (
              <BandProfileSection
                query={searchQuery}
                followedBands={followedBands}
                savedGigKeys={savedGigKeys}
                onToggleFollow={handleToggleFollow}
                onToggleSaveGig={handleToggleSaveGig}
                onSelectBand={handleSearchSubmit}
                onClearSearch={handleResetHome}
              />
            ) : (
              <DiscoverySection
                savedGigKeys={savedGigKeys}
                followedBands={followedBands}
                onSelectBand={handleSearchSubmit}
                onToggleSaveGig={handleToggleSaveGig}
                onToggleFollow={handleToggleFollow}
                onOpenArtists={() => {
                  setActiveTab('artists');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}

        {activeTab === 'explore' && (
          <div className="pt-8">
            <DiscoverySection
              savedGigKeys={savedGigKeys}
              followedBands={followedBands}
              onSelectBand={handleSearchSubmit}
              onToggleSaveGig={handleToggleSaveGig}
              onToggleFollow={handleToggleFollow}
              onOpenArtists={() => {
                setActiveTab('artists');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {activeTab === 'artists' && (
          <ArtistsView
            followedBands={followedBands}
            onSelectBand={handleSearchSubmit}
            onToggleFollow={handleToggleFollow}
            onOpenImageCredits={() => setIsImageCreditsOpen(true)}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            savedGigKeys={savedGigKeys}
            onToggleSaveGig={handleToggleSaveGig}
            onSelectBand={handleSearchSubmit}
          />
        )}

        {activeTab === 'saved' && (
          <SavedSchedulesView
            savedGigKeys={savedGigKeys}
            followedBands={followedBands}
            onToggleSaveGig={handleToggleSaveGig}
            onSelectBand={handleSearchSubmit}
            onToggleFollow={handleToggleFollow}
            onExploreGigs={() => {
              setActiveTab('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <footer className="bg-[#0B0B0B] border-t border-white/10 py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <span className="text-lg font-extrabold tracking-tight text-neutral-300">
                <span className="text-[#088F8F]">Gig</span>Tracker
              </span>
              <p className="text-xs text-neutral-500 mt-1">
                밴드 단독 콘서트 · 라이브 클럽 · 페스티벌 일정 및 예매 오픈 안내
              </p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-400">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('explore');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors inline-flex items-center min-h-[44px] px-1"
              >
                공연 일정
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('artists');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors inline-flex items-center min-h-[44px] px-1"
              >
                아티스트
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('calendar');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors inline-flex items-center min-h-[44px] px-1"
              >
                공연 캘린더
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('saved');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors inline-flex items-center min-h-[44px] px-1"
              >
                관심 일정
              </button>
              <button
                type="button"
                onClick={() => setIsImageCreditsOpen(true)}
                className="text-neutral-300 hover:text-[#72F2B4] transition-colors inline-flex items-center min-h-[44px] px-1"
              >
                사진 출처 · 저작권 안내
              </button>
            </div>
          </div>
          <p className="mt-6 pt-6 border-t border-white/5 text-xs text-neutral-500 leading-relaxed">
            &copy; 2026 GigTracker. 본 사이트는 티켓을 직접 판매하지 않으며, 공식 채널 기준 공연 일정과 예매 오픈 정보를 안내합니다. 아티스트 프로필 사진은 공식 SNS 무단 복제가 아닌 Deezer 공개 아티스트 프로필 및 Wikimedia Commons 출처로 표시되며, 저작권은 각 아티스트와 소속사에 있습니다.
          </p>
        </div>
      </footer>

      <ImageCreditsModal
        isOpen={isImageCreditsOpen}
        onClose={() => setIsImageCreditsOpen(false)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
