import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'footer' | 'inline';
}

export function PWAInstallButton({ variant = 'footer' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide completely when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const label = isInstallable
    ? "Telefonga o'rnatish"
    : isIOS
    ? "iPhone'ga o'rnatish"
    : "Ilova sifatida o'rnatish";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'inline'
            ? 'inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#0F6A5B]/35 bg-[#EBF4F2] px-4 py-2 text-xs font-semibold text-[#0F6A5B] transition-colors hover:bg-[#DCECE8] whitespace-nowrap shrink-0'
            : 'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2E6E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F6A5B] transition-colors hover:border-[#0F6A5B] hover:bg-[#EBF4F2] whitespace-nowrap shrink-0'
        }
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#E2E6E5] bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E6E5] pb-4">
              <div>
                <h3 id="pwa-guide-title" className="text-lg font-bold text-[#0F172A]">
                  Qalam’ni telefonga o‘rnatish
                </h3>
                <p className="mt-1 text-xs text-[#64748B]">
                  Hech qanday do‘kon to‘lovisiz bosh ekranda ilova kabi ochiladi va oflayn
                  ishlaydi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Oynani yopish"
                className="cursor-pointer rounded-lg p-1.5 text-[#475569] hover:bg-[#F6F8F7]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm text-[#475569]">
              <div className={isIOS ? 'rounded-xl bg-[#F6F8F7] p-4' : ''}>
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                  <Share className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                  iPhone / iPad (Safari)
                </p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed">
                  <li>
                    Pastdagi <strong>Ulashish (Share)</strong> tugmasini bosing.
                  </li>
                  <li>
                    Ro‘yxatdan <strong>«Bosh ekranga qo‘shish» (Add to Home Screen)</strong>{' '}
                    bandini tanlang.
                  </li>
                  <li>
                    Yuqori o‘ngdagi <strong>«Qo‘shish» (Add)</strong> tugmasini bosing.
                  </li>
                </ol>
              </div>

              <div className={!isIOS ? 'rounded-xl bg-[#F6F8F7] p-4' : ''}>
                <p className="flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                  <Download className="h-4 w-4 text-[#0F6A5B]" aria-hidden="true" />
                  Android (Chrome)
                </p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed">
                  <li>
                    Brauzer yuqori o‘ng burchagidagi <strong>⋮</strong> menyusini oching.
                  </li>
                  <li>
                    <strong>«Ilovani o‘rnatish»</strong> yoki{' '}
                    <strong>«Bosh ekranga qo‘shish»</strong> bandini bosing.
                  </li>
                  <li>
                    Tasdiqlang — <strong>Qalam</strong> telefoningiz ekranida paydo bo‘ladi.
                  </li>
                </ol>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full cursor-pointer rounded-lg bg-[#0F6A5B] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5549]"
            >
              Tushunarli
            </button>
          </div>
        </div>
      )}
    </>
  );
}
