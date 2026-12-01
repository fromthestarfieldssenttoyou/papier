import React, {useMemo, useState} from 'react';
import {Plus, Search, Star, X} from 'lucide-react';
import {Notebook, ThemeSwatch} from '../types/papier';
import {NotebookCover} from './NotebookCover';

interface ShelfViewProps {
  notebooks: Notebook[];
  theme: ThemeSwatch;
  filterFavoritesOnly: boolean;
  onChangeFilterFavorites: (val: boolean) => void;
  onOpenNotebook: (notebook: Notebook) => void;
  onCreateNotebook: () => void;
  onEditNotebook: (notebook: Notebook) => void;
  onToggleFavorite: (notebookId: string) => void;
}

export const ShelfView: React.FC<ShelfViewProps> = ({
  notebooks,
  theme,
  filterFavoritesOnly,
  onChangeFilterFavorites,
  onOpenNotebook,
  onCreateNotebook,
  onEditNotebook,
  onToggleFavorite,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotebooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notebooks.filter((nb) => {
      if (filterFavoritesOnly && !nb.isFavorite) return false;
      if (!q) return true;
      if (nb.title.toLowerCase().includes(q)) return true;
      if (nb.subtitle.toLowerCase().includes(q)) return true;
      return nb.pages.some(
        (pg) =>
          pg.title.toLowerCase().includes(q) ||
          pg.contentHtml.replace(/<[^>]+>/g, ' ').toLowerCase().includes(q)
      );
    });
  }, [notebooks, filterFavoritesOnly, searchQuery]);

  // Group into shelves of 4 notebooks per ledge for wide website screens
  const shelfRows = useMemo(() => {
    const rows: Notebook[][] = [];
    for (let i = 0; i < filteredNotebooks.length; i += 4) {
      rows.push(filteredNotebooks.slice(i, i + 4));
    }
    return rows;
  }, [filteredNotebooks]);

  return (
    <div className="space-y-5">
      {/* Search + Favorites segmented toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9C928D]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notebooks, subtitles, or notes..."
            className="h-11 w-full rounded-full border border-[#B7B1AD] bg-white pr-9 pl-10 text-sm text-[#5D5551] placeholder:text-[#A89F9A] focus:border-[#5D5551] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#8E847E] hover:bg-[#F3F1EF] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-full border border-[#B7B1AD] bg-[#FAF9F8] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onChangeFilterFavorites(false)}
            style={{
              backgroundColor: !filterFavoritesOnly ? theme.tintBg : 'transparent',
            }}
            className={`min-h-[34px] rounded-full px-4 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              !filterFavoritesOnly
                ? 'border border-[#5D5551] text-[#5D5551]'
                : 'border border-transparent text-[#857B76] hover:text-[#5D5551]'
            }`}
          >
            All Shelf
          </button>
          <button
            type="button"
            onClick={() => onChangeFilterFavorites(true)}
            style={{
              backgroundColor: filterFavoritesOnly ? theme.tintBg : 'transparent',
            }}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              filterFavoritesOnly
                ? 'border border-[#5D5551] text-[#5D5551]'
                : 'border border-transparent text-[#857B76] hover:text-[#5D5551]'
            }`}
          >
            <Star className={`h-3.5 w-3.5 ${filterFavoritesOnly ? 'fill-current' : ''}`} />
            <span>Favorites</span>
          </button>
        </div>
      </div>

      {/* Full-width pastel-tinted outlined pill button (+ New Notebook) */}
      <button
        type="button"
        onClick={onCreateNotebook}
        style={{
          backgroundColor: theme.pillBg,
        }}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#5D5551] px-5 py-2.5 text-sm font-medium text-[#5D5551] transition-colors hover:opacity-90 cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>+ New Notebook</span>
      </button>

      {/* Bookshelf Ledges */}
      {shelfRows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#B7B1AD] bg-[#FAF9F8] px-6 py-14 text-center">
          <p
            className="text-lg font-medium text-[#5D5551]"
            style={{fontFamily: 'var(--font-serif-paper)'}}
          >
            {filterFavoritesOnly
              ? 'No favorite notebooks yet'
              : searchQuery
                ? 'No notebooks match your search'
                : 'Your shelf is empty'}
          </p>
          <p className="mt-1 text-xs text-[#8E847E]">
            {filterFavoritesOnly
              ? 'Tap the star on any notebook cover to pin it here.'
              : 'Create a new notebook above to start writing and decorating.'}
          </p>
        </div>
      ) : (
        <div className="space-y-8 pt-2">
          {shelfRows.map((row, rowIndex) => (
            <div key={rowIndex} className="relative">
              <div className="grid grid-cols-3 gap-3 px-2 pb-4 sm:gap-6 sm:px-6 sm:pb-5 lg:grid-cols-4">
                {row.map((nb) => (
                  <NotebookCover
                    key={nb.id}
                    notebook={nb}
                    theme={theme}
                    onOpen={onOpenNotebook}
                    onEdit={onEditNotebook}
                    onToggleFavorite={onToggleFavorite}
                  />
                ))}
              </div>

              {/* Pastel Shelf Ledge */}
              <div
                aria-hidden="true"
                className="h-4 w-full rounded-full border border-[#B7B1AD] transition-colors duration-200"
                style={{
                  backgroundColor: theme.ledgeColor,
                  boxShadow: '0 3px 0 rgba(93,85,81,0.06)',
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
