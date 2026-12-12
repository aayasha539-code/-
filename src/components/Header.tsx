import { useState } from 'react';
import { Bookmark, Menu, X } from 'lucide-react';
import { ActiveTab } from '../types/gig';

interface HeaderProps {
  activeTab: ActiveTab;
  savedCount: number;
  onNavigate: (tab: ActiveTab) => void;
  onResetHome: () => void;
}

const NAV_ITEMS: { id: Exclude<ActiveTab, 'saved'>; label: string }[] = [
  { id: 'home', label: '홈' },
  { id: 'explore', label: '공연 일정' },
  { id: 'artists', label: '아티스트' },
  { id: 'calendar', label: '캘린더' },
];

export function Header({ activeTab, savedCount, onNavigate, onResetHome }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: ActiveTab) => {
    setMobileMenuOpen(false);
    if (tab === 'home') {
      onResetHome();
    } else {
      onNavigate(tab);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#121212]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={onResetHome}
            className="text-xl sm:text-2xl font-extrabold tracking-tight text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#088F8F] rounded"
          >
            <span className="text-[#088F8F]">Gig</span>
            <span className="text-white">Tracker</span>
          </button>

          {/* Zone 2: Clean Single-line Text Navigation Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="주요 메뉴">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-[#088F8F] ${
                  activeTab === item.id
                    ? 'text-white border-[#72F2B4]'
                    : 'text-neutral-400 border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('saved');
              }}
              className={`hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#72F2B4] ${
                activeTab === 'saved'
                  ? 'bg-[#72F2B4] text-[#121212]'
                  : 'bg-[#088F8F] hover:bg-[#067272] text-white'
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0" />
              <span>관심 일정</span>
              <span className="font-mono-num tabular-nums text-xs opacity-90">({savedCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-neutral-300 hover:text-white rounded-lg focus-visible:outline-2 focus-visible:outline-[#088F8F] min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#1E1E1E] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                activeTab === item.id
                  ? 'bg-[#088F8F]/20 text-[#72F2B4]'
                  : 'text-neutral-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigate('saved');
            }}
            className="w-full text-left px-3 py-3 rounded-lg text-sm font-semibold bg-[#088F8F] text-white flex items-center justify-between min-h-[44px] mt-2"
          >
            <span>관심 일정</span>
            <span className="font-mono-num tabular-nums">{savedCount}건</span>
          </button>
        </div>
      )}
    </header>
  );
}
