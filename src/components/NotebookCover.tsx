import React from 'react';
import {MoreHorizontal, Star} from 'lucide-react';
import {Notebook, ThemeSwatch} from '../types/papier';

interface NotebookCoverProps {
  notebook: Notebook;
  theme: ThemeSwatch;
  onOpen: (notebook: Notebook) => void;
  onEdit: (notebook: Notebook) => void;
  onToggleFavorite: (notebookId: string) => void;
}

const RibbonBowSvg: React.FC<{color: string; className?: string}> = ({color, className = ''}) => (
  <svg viewBox="0 0 64 52" className={className} fill="none">
    <path
      d="M31 24C24 14 10 10 8 18C6 25 18 30 30 26"
      fill={color}
      stroke="#5D5551"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M33 24C40 14 54 10 56 18C58 25 46 30 34 26"
      fill={color}
      stroke="#5D5551"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M29 27L18 44L25 42L31 29"
      fill={color}
      stroke="#5D5551"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M35 27L46 44L39 42L33 29"
      fill={color}
      stroke="#5D5551"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="25" r="4" fill={color} stroke="#5D5551" strokeWidth="1.5" />
  </svg>
);

export const NotebookCover: React.FC<NotebookCoverProps> = ({
  notebook,
  theme,
  onOpen,
  onEdit,
  onToggleFavorite,
}) => {
  const pageCount = notebook.pages.length;

  const renderCoverArt = () => {
    // Custom photo uploaded by user
    if (notebook.coverPhotoUrl) {
      return (
        <div className="relative mx-auto mt-3 flex h-[116px] w-[104px] items-center justify-center">
          <div className="h-full w-full rounded-sm border border-[#D4CEC9] bg-white p-1.5 pb-4 shadow-xs">
            <img
              src={notebook.coverPhotoUrl}
              alt={notebook.title}
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-[2px] object-cover"
            />
          </div>
          <RibbonBowSvg
            color={theme.swatchColor}
            className="pointer-events-none absolute -top-3 -right-3 h-10 w-10 rotate-12"
          />
          <RibbonBowSvg
            color={theme.swatchColor}
            className="pointer-events-none absolute -bottom-2 -left-3 h-9 w-9 -rotate-12"
          />
        </div>
      );
    }

    switch (notebook.coverTemplate) {
      case 'floral':
        return (
          <div className="relative mx-auto mt-3 flex h-[116px] w-[104px] items-center justify-center">
            <div className="h-full w-full rounded-sm border border-[#D4CEC9] bg-white p-1.5 pb-4 shadow-xs">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[2px] bg-[#F5F1EC]">
                <svg viewBox="0 0 80 80" className="h-full w-full" fill="none">
                  <rect width="80" height="80" fill="#F8F3EC" />
                  <path
                    d="M40 68V34M40 50C32 46 28 38 30 32M40 46C48 42 52 34 50 28"
                    stroke="#7D9676"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="40" cy="24" r="9" fill="#E6C9DC" stroke="#5D5551" strokeWidth="1.2" />
                  <circle cx="30" cy="30" r="7" fill="#D9CEF0" stroke="#5D5551" strokeWidth="1.2" />
                  <circle cx="50" cy="28" r="7" fill="#F6D8CE" stroke="#5D5551" strokeWidth="1.2" />
                  <circle cx="40" cy="24" r="3" fill="#FBE8A6" />
                </svg>
              </div>
            </div>
            <RibbonBowSvg
              color="#DFD2F2"
              className="pointer-events-none absolute -top-3 -left-3 h-10 w-10 -rotate-12"
            />
            <RibbonBowSvg
              color="#DFD2F2"
              className="pointer-events-none absolute -bottom-2 -right-3 h-10 w-10 rotate-12"
            />
          </div>
        );

      case 'gingham':
        return (
          <div className="relative mx-auto mt-3 flex h-[116px] w-[104px] items-center justify-center">
            <div
              className="h-full w-full rounded-md border border-[#B7B1AD] p-2 shadow-xs"
              style={{
                backgroundColor: '#FFFFFF',
                backgroundImage: `linear-gradient(90deg, ${theme.swatchColor}66 50%, transparent 50%), linear-gradient(${theme.swatchColor}66 50%, transparent 50%)`,
                backgroundSize: '18px 18px',
              }}
            >
              <div className="flex h-full w-full items-center justify-center rounded border border-[#5D5551]/60 bg-white/90 px-2 text-center">
                <span
                  className="text-[11px] font-medium text-[#5D5551] line-clamp-2"
                  style={{fontFamily: 'var(--font-serif-paper)'}}
                >
                  {notebook.subtitle || 'notes'}
                </span>
              </div>
            </div>
          </div>
        );

      case 'matcha':
        return (
          <div className="relative mx-auto mt-3 flex h-[116px] w-[104px] items-center justify-center">
            <div className="h-full w-full rounded-sm border border-[#C6D8C7] bg-white p-1.5 pb-4 shadow-xs">
              <div className="flex h-full w-full items-center justify-center rounded-[2px] bg-[#EDF5EE]">
                <svg viewBox="0 0 80 80" className="h-16 w-16" fill="none">
                  <rect
                    x="24"
                    y="26"
                    width="32"
                    height="38"
                    rx="5"
                    fill="#FFFFFF"
                    stroke="#5D5551"
                    strokeWidth="1.6"
                  />
                  <rect x="27" y="38" width="26" height="23" rx="3" fill="#B5D9B5" />
                  <circle cx="35" cy="36" r="5" fill="#F2F7F2" stroke="#B5D9B5" strokeWidth="1" />
                  <circle cx="44" cy="37" r="4" fill="#F2F7F2" stroke="#B5D9B5" strokeWidth="1" />
                  <path d="M44 13L39 26" stroke="#7A9A78" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
            <RibbonBowSvg
              color="#CEE8D6"
              className="pointer-events-none absolute -top-2.5 -right-2.5 h-9 w-9 rotate-12"
            />
          </div>
        );

      case 'clouds':
        return (
          <div className="relative mx-auto mt-3 flex h-[116px] w-[104px] items-center justify-center">
            <div className="h-full w-full rounded-sm border border-[#D4CEC9] bg-white p-1.5 pb-4 shadow-xs">
              <div className="flex h-full w-full items-center justify-center rounded-[2px] bg-gradient-to-b from-[#DCEBFB] to-[#F5F9FD]">
                <svg viewBox="0 0 80 80" className="h-16 w-16" fill="none">
                  <path
                    d="M20 48C15 48 12 44 12 39C12 34.5 15.5 31 20 31C21.5 24.5 27.5 20 34.5 20C42.5 20 49 26 49.8 33.8C50.6 33.5 51.5 33.3 52.5 33.3C57.5 33.3 61.5 37.3 61.5 42.3C61.5 45.8 59.4 48 55 48H20Z"
                    fill="#FFFFFF"
                    stroke="#5D5551"
                    strokeWidth="1.5"
                  />
                  <circle cx="56" cy="22" r="4" fill="#FCE8A6" />
                </svg>
              </div>
            </div>
            <RibbonBowSvg
              color="#ECEAE7"
              className="pointer-events-none absolute -top-2.5 -right-2.5 h-9 w-9 rotate-12"
            />
          </div>
        );

      case 'polaroid-ribbon':
      default:
        return (
          <div className="relative mx-auto mt-3 flex h-[116px] w-[104px] items-center justify-center">
            <div className="h-full w-full rounded-sm border border-[#D4CEC9] bg-white p-1.5 pb-4 shadow-xs">
              <div
                className="flex h-full w-full items-center justify-center overflow-hidden rounded-[2px]"
                style={{backgroundColor: theme.tintBg}}
              >
                <svg viewBox="0 0 80 80" className="h-16 w-16" fill="none">
                  <rect
                    x="18"
                    y="16"
                    width="44"
                    height="48"
                    rx="4"
                    fill="#FFFFFF"
                    stroke="#5D5551"
                    strokeWidth="1.4"
                  />
                  <line x1="25" y1="28" x2="55" y2="28" stroke="#D8D2CE" strokeWidth="1.5" />
                  <line x1="25" y1="38" x2="55" y2="38" stroke="#D8D2CE" strokeWidth="1.5" />
                  <line x1="25" y1="48" x2="45" y2="48" stroke="#D8D2CE" strokeWidth="1.5" />
                  <path
                    d="M49 52C49 52 43 48 43 44.5C43 42.5 44.5 41 46.2 41C47.4 41 48.4 41.8 49 42.8C49.6 41.8 50.6 41 51.8 41C53.5 41 55 42.5 55 44.5C55 48 49 52 49 52Z"
                    fill={theme.swatchColor}
                    stroke="#5D5551"
                    strokeWidth="1.1"
                  />
                </svg>
              </div>
            </div>
            <RibbonBowSvg
              color="#EFE9E6"
              className="pointer-events-none absolute -top-3 -right-3 h-10 w-10 rotate-12"
            />
            <RibbonBowSvg
              color="#EFE9E6"
              className="pointer-events-none absolute -bottom-2 -left-3 h-9 w-9 -rotate-12"
            />
          </div>
        );
    }
  };

  return (
    <div className="group flex flex-col items-center">
      {/* Realistic rounded-corner notebook cover with spine crease & right clasp tab */}
      <div className="relative flex w-full max-w-[116px] justify-center sm:max-w-[196px]">
        <button
          type="button"
          onClick={() => onOpen(notebook)}
          style={{backgroundColor: notebook.spineColor || '#FBF8F9'}}
          className="relative flex h-[156px] w-[104px] flex-col items-center rounded-l-[5px] rounded-r-[14px] border border-[#B7B1AD] px-2 pt-3 pb-2.5 text-center shadow-[0_6px_16px_rgba(93,85,81,0.08)] transition-all duration-200 group-hover:-translate-y-1.5 group-hover:border-[#5D5551] group-hover:shadow-[0_12px_24px_rgba(93,85,81,0.12)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D5551] sm:h-[242px] sm:w-[180px] sm:rounded-l-[7px] sm:rounded-r-[22px] sm:px-4 sm:pt-5 sm:pb-4"
        >
          {/* Left vertical spine crease */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[12px] w-[1px] bg-[#5D5551]/15 shadow-[1px_0_0_rgba(255,255,255,0.7)] sm:left-[19px]"
          />

          {/* Handwritten cover title */}
          <span
            className="line-clamp-2 w-full pl-1.5 text-[12px] leading-tight text-[#5D5551] sm:pl-2 sm:text-[17px]"
            style={{fontFamily: 'var(--font-hand-paper)'}}
          >
            {notebook.title}
          </span>

          {/* Center cover template / photo */}
          <div className="origin-top scale-[0.58] pl-1.5 sm:scale-100 sm:pl-2">
            {renderCoverArt()}
          </div>

          {/* Subtitle at bottom of cover */}
          {notebook.subtitle && (
            <span className="mt-auto hidden line-clamp-1 pl-2 text-[10px] tracking-wide text-[#8E847E] sm:block">
              {notebook.subtitle}
            </span>
          )}

          {/* Characteristic right-edge clasp tab */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-[6px] flex h-7 w-5 -translate-y-1/2 items-center justify-center rounded-l-sm rounded-r-lg border border-[#D4CEC9] bg-white shadow-[0_2px_6px_rgba(93,85,81,0.10)] sm:-right-[10px] sm:h-11 sm:w-8 sm:rounded-l-md sm:rounded-r-xl"
          >
            <span className="h-2.5 w-2.5 rounded-full border border-[#D4CEC9] bg-[#FAF9F8] sm:h-4 sm:w-4" />
          </span>
        </button>

        {/* Favorite star badge on top-right */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(notebook.id);
          }}
          title={notebook.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-label={notebook.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full border transition-opacity cursor-pointer sm:top-2.5 sm:right-3.5 sm:h-8 sm:w-8 ${
            notebook.isFavorite
              ? 'border-[#5D5551]/30 bg-white/95 text-[#C97B8D] opacity-100'
              : 'border-[#B7B1AD]/60 bg-white/80 text-[#9B918C] opacity-0 group-hover:opacity-100'
          }`}
        >
          <Star className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${notebook.isFavorite ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Label row below notebook (inspired by reference image) */}
      <div className="mt-2.5 flex items-center justify-center gap-1 sm:mt-3 sm:gap-1.5">
        <button
          type="button"
          onClick={() => onOpen(notebook)}
          className="max-w-[78px] truncate text-xs font-semibold text-[#3C3633] hover:underline cursor-pointer sm:max-w-[140px] sm:text-sm"
        >
          {notebook.title}
        </button>
        <button
          type="button"
          onClick={() => onEdit(notebook)}
          title="Edit notebook details"
          aria-label={`Edit ${notebook.title}`}
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3C3633] text-white transition-transform hover:scale-105 cursor-pointer sm:h-6 sm:w-6"
        >
          <MoreHorizontal className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </button>
      </div>

      <span className="mt-0.5 text-[11px] text-[#9C928D] tabular-nums sm:text-xs">
        {pageCount} {pageCount === 1 ? 'page' : 'pages'}
      </span>
    </div>
  );
};
