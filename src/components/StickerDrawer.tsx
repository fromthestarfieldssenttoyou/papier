import React, {useRef, useState} from 'react';
import {ImagePlus, X} from 'lucide-react';
import {
  STICKER_CATEGORIES,
  STICKER_LIBRARY,
  StickerTemplate,
} from '../constants/stickers';
import {DecorationCategory, ThemeSwatch} from '../types/papier';
import {compressImageFile} from '../utils/storage';
import {DecorationGraphic} from './DecorationGraphic';

interface StickerDrawerProps {
  theme: ThemeSwatch;
  onAddTemplate: (tpl: StickerTemplate) => void;
  onAddUploadedImage: (dataUrl: string) => void;
  onClose?: () => void;
}

export const StickerDrawer: React.FC<StickerDrawerProps> = ({
  theme,
  onAddTemplate,
  onAddUploadedImage,
  onClose,
}) => {
  const [activeCategory, setActiveCategory] = useState<DecorationCategory | 'all'>('all');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = STICKER_LIBRARY.filter((item) =>
    activeCategory === 'all' ? true : item.category === activeCategory
  );

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageFile(file, 720);
      onAddUploadedImage(dataUrl);
    } catch {
      setUploadError('Could not process that image.');
    }
    e.target.value = '';
  };

  return (
    <aside className="no-print flex flex-col rounded-2xl border border-[#5D5551] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-[#B7B1AD]/60 pb-2.5">
        <div>
          <h3
            className="text-sm font-bold text-[#4A433F]"
            style={{fontFamily: 'var(--font-serif-paper)'}}
          >
            Stickers &amp; Stationery
          </h3>
          <p className="text-[11px] text-[#8E847E]">
            Click any item to place on sheet · Double-click notes/labels to edit
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sticker drawer"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5D5551] hover:bg-[#F3F1EF] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {STICKER_CATEGORIES.map((cat) => {
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              style={{backgroundColor: active ? theme.tintBg : '#FFFFFF'}}
              className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'border-[#5D5551] text-[#5D5551]'
                  : 'border-[#B7B1AD] text-[#7D736E] hover:border-[#5D5551]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Upload Custom Image Button */}
      <div className="mt-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          style={{backgroundColor: theme.pillBg}}
          className="flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full border border-[#5D5551] px-4 text-xs font-medium text-[#5D5551] transition-colors hover:opacity-90 cursor-pointer"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>Upload Photo / Custom Sticker</span>
        </button>
        {uploadError && <p className="mt-1 text-xs text-[#B45353]">{uploadError}</p>}
      </div>

      {/* Sticker Grid */}
      <div className="mt-3 grid max-h-[380px] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-2">
        {filtered.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onAddTemplate(item)}
            className="group flex flex-col items-center justify-between rounded-xl border border-[#B7B1AD] bg-[#FAF9F8] p-2.5 transition-all hover:border-[#5D5551] hover:bg-white cursor-pointer"
          >
            <div className="flex h-16 w-full items-center justify-center overflow-hidden p-1">
              <div
                className="flex items-center justify-center"
                style={{
                  width: Math.min(84, item.defaultWidth * 0.55),
                  height: Math.min(56, item.defaultHeight * 0.55),
                }}
              >
                <DecorationGraphic
                  decoration={{
                    category: item.category,
                    templateKey: item.key,
                    text: item.defaultText,
                    bgColor: item.bgColor,
                    textColor: item.textColor,
                  }}
                />
              </div>
            </div>
            <span className="mt-1.5 w-full truncate text-center text-[11px] font-medium text-[#5D5551]">
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
};
