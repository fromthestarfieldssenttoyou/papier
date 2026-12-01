import React from 'react';
import {BookOpen, Cloud, CloudOff, FileText} from 'lucide-react';
import {ThemeSwatch} from '../types/papier';
import {PWAInstallButton} from './PWAInstallButton';

interface RetroHeaderCardProps {
  theme: ThemeSwatch;
  notebookCount: number;
  pageCount: number;
  isDriveConnected: boolean;
  driveUserEmail?: string | null;
  onOpenDriveModal: () => void;
  activeViewTitle?: string;
}

export const RetroHeaderCard: React.FC<RetroHeaderCardProps> = ({
  theme,
  notebookCount,
  pageCount,
  isDriveConnected,
  driveUserEmail,
  onOpenDriveModal,
  activeViewTitle = 'papier_shelf.exe',
}) => {
  return (
    <section
      aria-label="Papier Shelf Header"
      className="no-print w-full overflow-hidden rounded-2xl border border-[#5D5551] bg-white shadow-[0_2px_0_rgba(93,85,81,0.08)]"
    >
      {/* Soft grey retro title bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#B7B1AD] bg-[#F2F0EE] px-3.5 py-2">
        <div className="flex items-center gap-2.5">
          {/* Three graduated dots */}
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full border border-[#5D5551] bg-[#A89F9A]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#5D5551] bg-[#CFC9C5]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#5D5551] bg-[#F7F5F3]" />
          </div>
          <span
            className="text-xs font-medium tracking-tight text-[#5D5551]"
            style={{fontFamily: 'var(--font-mono-retro)'}}
          >
            {activeViewTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton theme={theme} />
          <button
            type="button"
            onClick={onOpenDriveModal}
            style={{
              backgroundColor: isDriveConnected ? theme.tintBg : '#FFFFFF',
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#5D5551] px-3.5 py-1.5 text-xs font-medium text-[#5D5551] transition-colors hover:bg-[#FAF8F7] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDriveConnected ? (
              <Cloud className="h-3.5 w-3.5" />
            ) : (
              <CloudOff className="h-3.5 w-3.5 text-[#8A807B]" />
            )}
            <span>{isDriveConnected ? 'Drive Connected' : 'Google Drive'}</span>
          </button>
        </div>
      </div>

      {/* Window body: pastel-tinted thumbnail frame + side-by-side detail pills */}
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {/* Pastel-tinted thumbnail frame */}
          <div
            className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#5D5551] transition-colors duration-200"
            style={{backgroundColor: theme.tintBg}}
          >
            <svg viewBox="0 0 48 48" className="h-11 w-11" fill="none">
              <rect
                x="10"
                y="6"
                width="26"
                height="36"
                rx="4"
                fill="#FFFFFF"
                stroke="#5D5551"
                strokeWidth="1.8"
              />
              <line
                x1="15"
                y1="7"
                x2="15"
                y2="41"
                stroke="#B7B1AD"
                strokeWidth="1.2"
              />
              <rect
                x="19"
                y="14"
                width="12"
                height="13"
                rx="1.5"
                fill={theme.swatchColor}
                stroke="#5D5551"
                strokeWidth="1.2"
              />
              <rect
                x="33"
                y="20"
                width="5"
                height="8"
                rx="2"
                fill="#FFFFFF"
                stroke="#5D5551"
                strokeWidth="1.4"
              />
            </svg>
          </div>

          <div className="min-w-0">
            <h1
              className="text-xl font-bold tracking-tight text-[#4A433F] sm:text-2xl"
              style={{fontFamily: 'var(--font-serif-paper)'}}
            >
              Papier Notes
            </h1>
            <p className="text-xs text-[#857B76]">
              Quiet digital stationery, notebooks, stickers &amp; printable pages
            </p>
          </div>
        </div>

        {/* Side-by-side detail pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3 py-1.5 text-xs font-medium text-[#5D5551] tabular-nums"
            style={{backgroundColor: theme.tintLight}}
          >
            <BookOpen className="h-3.5 w-3.5 text-[#7D736E]" />
            <span>
              {notebookCount} {notebookCount === 1 ? 'notebook' : 'notebooks'}
            </span>
          </div>

          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3 py-1.5 text-xs font-medium text-[#5D5551] tabular-nums"
            style={{backgroundColor: theme.tintLight}}
          >
            <FileText className="h-3.5 w-3.5 text-[#7D736E]" />
            <span>
              {pageCount} {pageCount === 1 ? 'page' : 'pages'}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenDriveModal}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B7B1AD] px-3 py-1.5 text-xs font-medium text-[#5D5551] transition-colors hover:border-[#5D5551] cursor-pointer"
            style={{backgroundColor: theme.tintBg}}
          >
            <span
              className="h-2.5 w-2.5 rounded-full border border-[#5D5551]"
              style={{backgroundColor: theme.swatchColor}}
            />
            <span className="max-w-[140px] truncate">
              {isDriveConnected && driveUserEmail ? driveUserEmail : `${theme.name} Theme`}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
