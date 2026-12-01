import React, {useState} from 'react';
import {Check, Plus, X} from 'lucide-react';
import {ThemeSwatch} from '../types/papier';

interface ThemeSwatchBarProps {
  swatches: ThemeSwatch[];
  activeThemeId: string;
  onSelectTheme: (id: string) => void;
  onAddCustomTheme: (hexColor: string, name: string) => void;
}

export const ThemeSwatchBar: React.FC<ThemeSwatchBarProps> = ({
  swatches,
  activeThemeId,
  onSelectTheme,
  onAddCustomTheme,
}) => {
  const [showCustomPicker, setShowCustomPicker] = useState(false);
  const [customColor, setCustomColor] = useState('#E8D5C4');
  const [customName, setCustomName] = useState('Latte');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddCustomTheme(customColor, customName.trim() || 'Custom');
    setShowCustomPicker(false);
  };

  return (
    <div className="no-print relative w-full rounded-2xl border border-[#B7B1AD] bg-white px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5 sm:gap-3.5">
          {swatches.map((swatch) => {
            const isActive = swatch.id === activeThemeId;
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => onSelectTheme(swatch.id)}
                title={`${swatch.name} theme`}
                aria-label={`Select ${swatch.name} theme`}
                aria-pressed={isActive}
                className={`group relative flex h-10 w-10 items-center justify-center rounded-full border transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5D5551] cursor-pointer ${
                  isActive
                    ? 'border-[#5D5551] ring-2 ring-[#5D5551]/20'
                    : 'border-[#B7B1AD] hover:border-[#5D5551]'
                }`}
                style={{backgroundColor: swatch.swatchColor}}
              >
                {isActive && (
                  <Check className="h-4 w-4 text-[#5D5551]" strokeWidth={2.5} />
                )}
                <span className="sr-only">{swatch.name}</span>
              </button>
            );
          })}
        </div>

        {/* + square button on the right */}
        <button
          type="button"
          onClick={() => setShowCustomPicker((prev) => !prev)}
          title="Add custom pastel swatch"
          aria-label="Add custom pastel swatch"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#5D5551] bg-white text-[#5D5551] transition-colors hover:bg-[#F5F4F2] cursor-pointer"
        >
          {showCustomPicker ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>

      {showCustomPicker && (
        <form
          onSubmit={handleAdd}
          className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#B7B1AD]/60 pt-3"
        >
          <label className="flex items-center gap-2 text-xs font-medium text-[#5D5551]">
            <span>Tint:</span>
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              className="h-8 w-10 cursor-pointer rounded border border-[#B7B1AD] bg-white p-0.5"
            />
          </label>
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Theme name"
            maxLength={16}
            className="h-9 rounded-lg border border-[#B7B1AD] bg-white px-3 text-xs text-[#5D5551] focus:border-[#5D5551] focus:outline-none"
          />
          <button
            type="submit"
            className="h-9 rounded-full border border-[#5D5551] bg-[#F5F4F2] px-4 text-xs font-medium text-[#5D5551] transition-colors hover:bg-[#EAE8E5] cursor-pointer"
          >
            Add Swatch
          </button>
        </form>
      )}
    </div>
  );
};
