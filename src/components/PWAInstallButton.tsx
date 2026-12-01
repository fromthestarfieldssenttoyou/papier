import React, {useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {ThemeSwatch} from '../types/papier';

interface PWAInstallButtonProps {
  theme: ThemeSwatch;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({theme}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        style={{
          backgroundColor: theme.pillBg,
          borderColor: '#5D5551',
        }}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium text-[#5D5551] transition-colors hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
        title="Install Papier Notes as an app"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{isIOS ? 'Add to Home' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#5D5551]/30 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#5D5551] bg-white p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#B7B1AD]/60 pb-3">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#5D5551]"
                  style={{backgroundColor: theme.tintBg}}
                >
                  <Smartphone className="h-4 w-4 text-[#5D5551]" />
                </span>
                <h3 className="text-sm font-semibold text-[#5D5551]">Install Papier Notes</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F5F4F2] cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#5D5551]">
                <p>Add Papier Notes to your iPhone or iPad Home Screen for full offline writing:</p>
                <ol className="list-decimal space-y-1.5 pl-4">
                  <li className="flex items-center gap-1.5">
                    Tap the <Share className="inline h-3.5 w-3.5" /> <strong>Share</strong> button in Safari.
                  </li>
                  <li>
                    Scroll down and select <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    Tap <strong>Add</strong> in the top-right corner.
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mt-3.5 space-y-2.5 text-xs leading-relaxed text-[#5D5551]">
                <p>
                  Papier Notes is ready for offline installation. Look for the{' '}
                  <strong>Install</strong> icon in your browser&apos;s address bar, or open your
                  browser menu and choose <strong>Install Papier Notes</strong> /{' '}
                  <strong>Add to Home Screen</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              style={{backgroundColor: theme.pillBg}}
              className="mt-4 w-full rounded-full border border-[#5D5551] py-2 text-xs font-medium text-[#5D5551] transition-colors hover:opacity-90 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
