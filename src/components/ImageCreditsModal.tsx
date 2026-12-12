import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { BANDS, IMAGE_SOURCES } from '../data/gigs';

interface ImageCreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ImageCreditsModal({ isOpen, onClose }: ImageCreditsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const deezerCount = BANDS.filter(
    (b) => b.imageSource === IMAGE_SOURCES.DEEZER.source
  ).length;
  const wikimediaCount = BANDS.length - deezerCount;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-credits-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[85vh] bg-[#1E1E1E] border border-white/15 rounded-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10">
          <div>
            <h2
              id="image-credits-title"
              className="text-lg sm:text-xl font-bold text-white tracking-tight"
            >
              아티스트 사진 출처 및 저작권 안내
            </h2>
            <p className="text-xs text-neutral-400 mt-1 font-mono-num tabular-nums">
              등록 아티스트 사진 총 {BANDS.length}장 (Deezer 공개 프로필 {deezerCount}장 · Wikimedia Commons {wikimediaCount}장) · 페스티벌 배너 1장
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="사진 출처 안내 닫기"
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-6">
          <div className="bg-[#121212] border border-white/10 rounded-xl p-4 space-y-2 text-xs text-neutral-300 leading-relaxed">
            <p className="font-semibold text-[#F2B441]">
              저작권 및 출처 안내
            </p>
            <p>
              본 페이지의 아티스트 사진 {BANDS.length}장은 인스타그램 등 공식 SNS 게시물을 무단 복제한 이미지가 아니라, 공개 음원 플랫폼 API(Deezer 공개 아티스트 프로필 {deezerCount}장)와 Wikimedia Commons({wikimediaCount}장)에서 확인된 이미지를 비영리 공연 일정 안내 목적으로 표시하고 있습니다.
            </p>
            <p className="text-neutral-400">
              각 아티스트 사진의 저작권과 초상권은 해당 아티스트·소속사·원저작권자에게 있습니다. 상업적 운영이나 공개 배포 시에는 소속사 공식 보도자료 또는 Creative Commons 라이선스 이미지로 교체하는 것을 권장하며, 권리자 요청 시 즉시 삭제·교체됩니다.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3">
              공통 배너 이미지 (1장)
            </h3>
            <div className="border-t border-white/10 divide-y divide-white/10 text-xs">
              <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div>
                  <p className="font-semibold text-neutral-100">페스티벌 메인 스테이지 배너</p>
                  <p className="text-neutral-500 font-mono-num">src/assets/images/hero_festival_stage_1794891002156.jpg</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[#72F2B4] font-medium">{IMAGE_SOURCES.GENERATED_BANNER.source}</p>
                  <p className="text-neutral-400">{IMAGE_SOURCES.GENERATED_BANNER.licenseNote}</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3">
              아티스트별 사진 출처 목록 ({BANDS.length}팀)
            </h3>
            <div className="border-t border-white/10 divide-y divide-white/10 text-xs">
              {BANDS.map((band, index) => (
                <div
                  key={band.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-neutral-100">
                      <span className="text-neutral-500 font-mono-num tabular-nums mr-2">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      {band.name}
                      <span className="text-neutral-400 font-normal ml-1.5">
                        ({band.englishName})
                      </span>
                    </p>
                    <p className="text-neutral-500 font-mono-num mt-0.5 truncate">
                      public/images/bands/{band.id}.jpg
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="flex sm:justify-end items-center gap-1.5">
                      <span className="text-neutral-200 font-medium">{band.imageSource}</span>
                      {band.imageSourceUrl && (
                        <a
                          href={band.imageSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${band.name} 사진 출처 사이트 열기`}
                          className="text-neutral-400 hover:text-[#72F2B4] transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    <p className="text-neutral-500 mt-0.5">{band.imageLicenseNote}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/10 flex justify-end bg-[#181818]">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#088F8F] hover:bg-[#067272] text-white text-xs font-semibold transition-colors min-h-[44px]"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
