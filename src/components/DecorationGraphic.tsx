import React from 'react';
import {PageDecoration} from '../types/papier';

interface DecorationGraphicProps {
  decoration: Pick<
    PageDecoration,
    'category' | 'templateKey' | 'text' | 'bgColor' | 'textColor' | 'imageUrl'
  >;
  isEditingText?: boolean;
  onTextChange?: (val: string) => void;
  onFinishEditing?: () => void;
}

export const DecorationGraphic: React.FC<DecorationGraphicProps> = ({
  decoration,
  isEditingText = false,
  onTextChange,
  onFinishEditing,
}) => {
  const {category, templateKey, text, bgColor, textColor, imageUrl} = decoration;

  if (category === 'upload' && imageUrl) {
    return (
      <div className="h-full w-full overflow-hidden rounded-lg border border-[#B7B1AD] bg-white p-1.5 shadow-sm">
        <img
          src={imageUrl}
          alt="Custom sticker"
          referrerPolicy="no-referrer"
          className="h-full w-full rounded object-cover pointer-events-none select-none"
        />
      </div>
    );
  }

  if (category === 'washi') {
    let patternStyle: React.CSSProperties = {backgroundColor: bgColor || '#F7D4DF'};
    if (templateKey === 'washi-pink-gingham') {
      patternStyle = {
        backgroundColor: '#FFF6F8',
        backgroundImage:
          'linear-gradient(90deg, rgba(244,189,206,0.55) 50%, transparent 50%), linear-gradient(rgba(244,189,206,0.55) 50%, transparent 50%)',
        backgroundSize: '14px 14px',
      };
    } else if (templateKey === 'washi-mint-stripe') {
      patternStyle = {
        backgroundColor: '#E7F5EC',
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(160,213,178,0.55), rgba(160,213,178,0.55) 6px, transparent 6px, transparent 12px)',
      };
    } else if (templateKey === 'washi-butter-dots') {
      patternStyle = {
        backgroundColor: '#FCF0C2',
        backgroundImage: 'radial-gradient(#FFFFFF 2.2px, transparent 2.2px)',
        backgroundSize: '12px 12px',
      };
    } else if (templateKey === 'washi-lilac-grid') {
      patternStyle = {
        backgroundColor: '#EFE7FA',
        backgroundImage:
          'linear-gradient(to right, rgba(165,140,210,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(165,140,210,0.35) 1px, transparent 1px)',
        backgroundSize: '12px 12px',
      };
    } else if (templateKey === 'washi-floral') {
      patternStyle = {
        backgroundColor: '#FBF3E8',
        backgroundImage:
          'radial-gradient(circle at 20% 50%, #F4B9C8 3px, transparent 3.5px), radial-gradient(circle at 55% 35%, #C7B9EA 2.5px, transparent 3px), radial-gradient(circle at 80% 65%, #A7CEA8 2.8px, transparent 3.3px)',
        backgroundSize: '36px 28px',
      };
    }

    return (
      <div
        className="relative h-full w-full opacity-90 shadow-[0_1px_3px_rgba(93,85,81,0.12)]"
        style={{
          ...patternStyle,
          borderLeft: '2px dashed rgba(93,85,81,0.28)',
          borderRight: '2px dashed rgba(93,85,81,0.28)',
        }}
      />
    );
  }

  if (category === 'sticky') {
    const isRuled = templateKey === 'sticky-sky';
    return (
      <div
        className="relative flex h-full w-full flex-col rounded-sm border border-[#B7B1AD] p-3 shadow-[0_4px_10px_rgba(93,85,81,0.10)]"
        style={{
          backgroundColor: bgColor || '#FDF3C7',
          backgroundImage: isRuled
            ? 'linear-gradient(to bottom, transparent 21px, rgba(93,85,81,0.14) 22px)'
            : undefined,
          backgroundSize: isRuled ? '100% 22px' : undefined,
        }}
      >
        {/* Top tape strip */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-14 -translate-x-1/2 rounded-[2px] border border-[#B7B1AD]/60 bg-white/75"
        />
        {isEditingText ? (
          <textarea
            autoFocus
            value={text || ''}
            onChange={(e) => onTextChange?.(e.target.value)}
            onBlur={() => onFinishEditing?.()}
            onPointerDown={(e) => e.stopPropagation()}
            className="h-full w-full resize-none bg-transparent text-sm leading-[22px] outline-none"
            style={{
              fontFamily: 'var(--font-hand-paper)',
              fontSize: '18px',
              color: textColor || '#5D5551',
            }}
          />
        ) : (
          <div
            className="h-full w-full overflow-hidden whitespace-pre-wrap text-left leading-[22px] select-none"
            style={{
              fontFamily: 'var(--font-hand-paper)',
              fontSize: '18px',
              color: textColor || '#5D5551',
            }}
          >
            {text || 'Double-click to write...'}
          </div>
        )}
      </div>
    );
  }

  if (category === 'label') {
    const isScallop = templateKey === 'label-scallop';
    const isDate = templateKey === 'label-date-stamp';
    return (
      <div
        className={`flex h-full w-full items-center justify-center border border-[#5D5551] px-2.5 py-1 shadow-[0_2px_4px_rgba(93,85,81,0.06)] ${
          isScallop ? 'rounded-full' : 'rounded-md'
        }`}
        style={{backgroundColor: bgColor || '#FFFDF9'}}
      >
        <div
          className={`flex h-full w-full items-center justify-center border border-dashed border-[#B7B1AD] px-2 ${
            isScallop ? 'rounded-full' : 'rounded-[3px]'
          }`}
        >
          {isEditingText ? (
            <input
              autoFocus
              type="text"
              value={text || ''}
              onChange={(e) => onTextChange?.(e.target.value)}
              onBlur={() => onFinishEditing?.()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onFinishEditing?.();
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="w-full bg-transparent text-center text-xs font-medium outline-none"
              style={{
                fontFamily: isDate ? 'var(--font-mono-retro)' : 'var(--font-serif-paper)',
                color: textColor || '#5D5551',
              }}
            />
          ) : (
            <span
              className="truncate text-center text-xs font-semibold tracking-wide select-none"
              style={{
                fontFamily: isDate ? 'var(--font-mono-retro)' : 'var(--font-serif-paper)',
                color: textColor || '#5D5551',
              }}
            >
              {text || 'LABEL'}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (category === 'clip') {
    const stroke =
      templateKey === 'clip-rose-gold'
        ? '#C7857B'
        : templateKey === 'clip-sage'
          ? '#7B9B82'
          : '#7B7774';
    return (
      <svg viewBox="0 0 44 96" className="h-full w-full drop-shadow-xs" fill="none">
        <path
          d="M14 26V72C14 81 30 81 30 72V18C30 8 10 8 10 18V66C10 73 22 73 22 66V26"
          stroke={stroke}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (category === 'doodle') {
    if (templateKey === 'doodle-sparkles') {
      return (
        <svg viewBox="0 0 84 72" className="h-full w-full" fill="none">
          <path
            d="M32 10L36 26L52 30L36 34L32 50L28 34L12 30L28 26L32 10Z"
            fill="#F9E8A6"
            stroke="#5D5551"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M64 36L66.5 44.5L75 47L66.5 49.5L64 58L61.5 49.5L53 47L61.5 44.5L64 36Z"
            fill="#F7D4DF"
            stroke="#5D5551"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="58" cy="18" r="2.5" fill="#5D5551" />
        </svg>
      );
    }
    if (templateKey === 'doodle-heart') {
      return (
        <svg viewBox="0 0 68 64" className="h-full w-full" fill="none">
          <path
            d="M34 54C34 54 11 39 11 23C11 15.5 17 10 24 10C28.8 10 32.3 12.8 34 16.5C35.7 12.8 39.2 10 44 10C51 10 57 15.5 57 23C57 39 34 54 34 54Z"
            stroke="#5D5551"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#FCE2E8"
          />
        </svg>
      );
    }
    if (templateKey === 'doodle-arrow') {
      return (
        <svg viewBox="0 0 96 56" className="h-full w-full" fill="none">
          <path
            d="M10 40C24 14 48 14 44 28C41 37 29 33 34 22C39 11 66 12 84 26"
            stroke="#5D5551"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M75 18L85 26.5L73 30"
            stroke="#5D5551"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 136 34" className="h-full w-full" fill="none">
        <path
          d="M6 20C16 10 26 28 36 18C46 8 56 28 66 18C76 8 86 28 96 18C106 8 116 28 130 16"
          stroke="#5D5551"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Die-cut stickers
  if (templateKey === 'sticker-ribbon-bow' || templateKey === 'sticker-lilac-bow') {
    const bowColor =
      templateKey === 'sticker-lilac-bow' ? '#DFD2F2' : bgColor || '#F4D8E0';
    return (
      <svg viewBox="0 0 88 72" className="h-full w-full drop-shadow-xs" fill="none">
        <path
          d="M42 32C32 16 12 10 9 22C6 32 24 38 41 34"
          fill={bowColor}
          stroke="#5D5551"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M46 32C56 16 76 10 79 22C82 32 64 38 47 34"
          fill={bowColor}
          stroke="#5D5551"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M39 36L23 62L34 59L43 39"
          fill={bowColor}
          stroke="#5D5551"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M49 36L65 62L54 59L45 39"
          fill={bowColor}
          stroke="#5D5551"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="44" cy="34" r="6" fill={bowColor} stroke="#5D5551" strokeWidth="2" />
      </svg>
    );
  }

  if (templateKey === 'sticker-matcha') {
    return (
      <svg viewBox="0 0 86 106" className="h-full w-full drop-shadow-xs" fill="none">
        <path d="M56 10L48 34" stroke="#6E9472" strokeWidth="4" strokeLinecap="round" />
        <rect
          x="20"
          y="32"
          width="46"
          height="62"
          rx="10"
          fill="#FFFFFF"
          stroke="#5D5551"
          strokeWidth="2.2"
        />
        <rect x="24" y="54" width="38" height="36" rx="6" fill="#B9DFBC" />
        <ellipse cx="43" cy="52" rx="18" ry="6" fill="#ECF7EE" stroke="#9DC9A1" strokeWidth="1.5" />
        <rect x="30" y="42" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#B7B1AD" strokeWidth="1.2" />
        <rect x="46" y="44" width="8" height="8" rx="2" fill="#FFFFFF" stroke="#B7B1AD" strokeWidth="1.2" />
      </svg>
    );
  }

  if (templateKey === 'sticker-strawberry') {
    return (
      <svg viewBox="0 0 88 88" className="h-full w-full drop-shadow-xs" fill="none">
        <path
          d="M44 24C26 24 18 38 22 54C26 68 38 78 44 78C50 78 62 68 66 54C70 38 62 24 44 24Z"
          fill="#F9BCC6"
          stroke="#5D5551"
          strokeWidth="2.2"
        />
        <path
          d="M32 24C34 15 40 12 44 18C48 12 54 15 56 24C50 28 38 28 32 24Z"
          fill="#B9DFB6"
          stroke="#5D5551"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="34" cy="42" r="2" fill="#5D5551" />
        <circle cx="44" cy="48" r="2" fill="#5D5551" />
        <circle cx="54" cy="42" r="2" fill="#5D5551" />
        <circle cx="38" cy="58" r="2" fill="#5D5551" />
        <circle cx="50" cy="58" r="2" fill="#5D5551" />
      </svg>
    );
  }

  if (templateKey === 'sticker-bear') {
    return (
      <svg viewBox="0 0 92 92" className="h-full w-full drop-shadow-xs" fill="none">
        <circle cx="24" cy="26" r="11" fill="#EAD7C5" stroke="#5D5551" strokeWidth="2.2" />
        <circle cx="68" cy="26" r="11" fill="#EAD7C5" stroke="#5D5551" strokeWidth="2.2" />
        <ellipse cx="46" cy="50" rx="28" ry="25" fill="#F2E3D4" stroke="#5D5551" strokeWidth="2.2" />
        <ellipse cx="46" cy="56" rx="11" ry="8" fill="#FFFDF9" />
        <circle cx="35" cy="46" r="2.6" fill="#5D5551" />
        <circle cx="57" cy="46" r="2.6" fill="#5D5551" />
        <ellipse cx="46" cy="53" rx="3.5" ry="2.5" fill="#5D5551" />
        <circle cx="29" cy="54" r="4" fill="#F6C2CC" opacity="0.7" />
        <circle cx="63" cy="54" r="4" fill="#F6C2CC" opacity="0.7" />
      </svg>
    );
  }

  if (templateKey === 'sticker-tulip') {
    return (
      <svg viewBox="0 0 78 108" className="h-full w-full drop-shadow-xs" fill="none">
        <path d="M39 98V46" stroke="#6E9472" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M39 80C24 76 18 64 20 52C30 56 36 66 39 78Z"
          fill="#B9DFB6"
          stroke="#5D5551"
          strokeWidth="1.8"
        />
        <path
          d="M24 32C24 46 31 52 39 52C47 52 54 46 54 32C54 22 49 16 45 22L39 14L33 22C29 16 24 22 24 32Z"
          fill="#F7C7D4"
          stroke="#5D5551"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (templateKey === 'sticker-stamp') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded border-2 border-dashed border-[#5D5551] bg-[#FFFDF9] p-1.5 shadow-xs">
        <div className="flex h-full w-full flex-col items-center justify-center border border-[#B7B1AD] bg-[#F4EFFD]/60 px-2">
          <span
            className="text-[10px] font-semibold tracking-widest text-[#5D5551]"
            style={{fontFamily: 'var(--font-mono-retro)'}}
          >
            PAR AVION
          </span>
          <span className="mt-0.5 text-[9px] text-[#8E847E]">PAPIER POST</span>
        </div>
      </div>
    );
  }

  // sticker-cloud
  return (
    <svg viewBox="0 0 104 72" className="h-full w-full drop-shadow-xs" fill="none">
      <path
        d="M24 54C15 54 10 47 10 39C10 31.5 16 25.5 23.5 25.5C26 15.5 35 9 46 9C59 9 69.5 18.5 71 31C72.5 30.5 74.2 30.2 76 30.2C84.5 30.2 91 36.8 91 45C91 50.8 87.5 54 80 54H24Z"
        fill="#FFFFFF"
        stroke="#5D5551"
        strokeWidth="2.2"
      />
      <circle cx="38" cy="36" r="2.2" fill="#5D5551" />
      <circle cx="56" cy="36" r="2.2" fill="#5D5551" />
      <path d="M44 41C46 43 48 43 50 41" stroke="#5D5551" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
};
