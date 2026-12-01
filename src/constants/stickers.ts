import {DecorationCategory} from '../types/papier';

export interface StickerTemplate {
  key: string;
  label: string;
  category: DecorationCategory;
  defaultWidth: number;
  defaultHeight: number;
  defaultText?: string;
  bgColor?: string;
  textColor?: string;
}

export const STICKER_CATEGORIES: {id: DecorationCategory | 'all'; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'washi', label: 'Washi Tape'},
  {id: 'sticky', label: 'Sticky Notes'},
  {id: 'sticker', label: 'Stickers'},
  {id: 'label', label: 'Labels'},
  {id: 'clip', label: 'Paper Clips'},
  {id: 'doodle', label: 'Doodles'},
];

export const STICKER_LIBRARY: StickerTemplate[] = [
  // Washi Tapes
  {
    key: 'washi-pink-gingham',
    label: 'Blush Gingham Tape',
    category: 'washi',
    defaultWidth: 168,
    defaultHeight: 36,
    bgColor: '#F7D4DF',
  },
  {
    key: 'washi-mint-stripe',
    label: 'Matcha Stripe Tape',
    category: 'washi',
    defaultWidth: 168,
    defaultHeight: 34,
    bgColor: '#CEE8D6',
  },
  {
    key: 'washi-floral',
    label: 'Wildflower Tape',
    category: 'washi',
    defaultWidth: 176,
    defaultHeight: 38,
    bgColor: '#FBF2E6',
  },
  {
    key: 'washi-butter-dots',
    label: 'Butter Polka Tape',
    category: 'washi',
    defaultWidth: 160,
    defaultHeight: 34,
    bgColor: '#F9EAB6',
  },
  {
    key: 'washi-lilac-grid',
    label: 'Lilac Grid Tape',
    category: 'washi',
    defaultWidth: 168,
    defaultHeight: 36,
    bgColor: '#E5D8F6',
  },

  // Editable Sticky Notes
  {
    key: 'sticky-butter',
    label: 'Butter Memo',
    category: 'sticky',
    defaultWidth: 170,
    defaultHeight: 165,
    defaultText: 'To do today:\n• morning tea\n• tidy desk',
    bgColor: '#FDF3C7',
    textColor: '#5D5551',
  },
  {
    key: 'sticky-blush',
    label: 'Blush Note',
    category: 'sticky',
    defaultWidth: 170,
    defaultHeight: 165,
    defaultText: 'Gentle reminder <3\nTake it slow.',
    bgColor: '#FCE6EE',
    textColor: '#5D5551',
  },
  {
    key: 'sticky-mint',
    label: 'Matcha Memo',
    category: 'sticky',
    defaultWidth: 170,
    defaultHeight: 165,
    defaultText: 'Matcha latte\n2g ceremonial\n150ml oat milk',
    bgColor: '#E5F4E9',
    textColor: '#485A4D',
  },
  {
    key: 'sticky-sky',
    label: 'Sky Ruled Note',
    category: 'sticky',
    defaultWidth: 180,
    defaultHeight: 165,
    defaultText: 'Notes from\nthis afternoon...',
    bgColor: '#E8F2FC',
    textColor: '#4A5663',
  },

  // Die-cut Stickers
  {
    key: 'sticker-ribbon-bow',
    label: 'Silk Bow (Blush)',
    category: 'sticker',
    defaultWidth: 88,
    defaultHeight: 72,
    bgColor: '#F4D8E0',
  },
  {
    key: 'sticker-lilac-bow',
    label: 'Silk Bow (Lilac)',
    category: 'sticker',
    defaultWidth: 88,
    defaultHeight: 72,
    bgColor: '#DFD2F2',
  },
  {
    key: 'sticker-matcha',
    label: 'Iced Matcha',
    category: 'sticker',
    defaultWidth: 86,
    defaultHeight: 106,
  },
  {
    key: 'sticker-strawberry',
    label: 'Berry Shortcake',
    category: 'sticker',
    defaultWidth: 88,
    defaultHeight: 88,
  },
  {
    key: 'sticker-bear',
    label: 'Paper Bear',
    category: 'sticker',
    defaultWidth: 92,
    defaultHeight: 92,
  },
  {
    key: 'sticker-tulip',
    label: 'Pressed Tulip',
    category: 'sticker',
    defaultWidth: 78,
    defaultHeight: 108,
  },
  {
    key: 'sticker-stamp',
    label: 'Air Mail Stamp',
    category: 'sticker',
    defaultWidth: 96,
    defaultHeight: 78,
  },
  {
    key: 'sticker-cloud',
    label: 'Puffy Cloud',
    category: 'sticker',
    defaultWidth: 104,
    defaultHeight: 72,
  },

  // Editable Labels
  {
    key: 'label-retro-frame',
    label: 'Archival Tag',
    category: 'label',
    defaultWidth: 156,
    defaultHeight: 54,
    defaultText: 'NO. 01 — ARCHIVE',
    bgColor: '#FFFDF9',
    textColor: '#5D5551',
  },
  {
    key: 'label-scallop',
    label: 'Scallop Label',
    category: 'label',
    defaultWidth: 148,
    defaultHeight: 56,
    defaultText: 'chapter one',
    bgColor: '#FCEBF0',
    textColor: '#5D5551',
  },
  {
    key: 'label-date-stamp',
    label: 'Date Stamp',
    category: 'label',
    defaultWidth: 144,
    defaultHeight: 46,
    defaultText: 'NOV 30 · 2026',
    bgColor: '#FFFFFF',
    textColor: '#7D6E68',
  },

  // Paper Clips
  {
    key: 'clip-silver',
    label: 'Silver Clip',
    category: 'clip',
    defaultWidth: 44,
    defaultHeight: 96,
  },
  {
    key: 'clip-rose-gold',
    label: 'Rose Gold Clip',
    category: 'clip',
    defaultWidth: 44,
    defaultHeight: 96,
  },
  {
    key: 'clip-sage',
    label: 'Sage Clip',
    category: 'clip',
    defaultWidth: 44,
    defaultHeight: 96,
  },

  // Doodles
  {
    key: 'doodle-sparkles',
    label: 'Twinkle Stars',
    category: 'doodle',
    defaultWidth: 84,
    defaultHeight: 72,
  },
  {
    key: 'doodle-heart',
    label: 'Ink Heart',
    category: 'doodle',
    defaultWidth: 68,
    defaultHeight: 64,
  },
  {
    key: 'doodle-arrow',
    label: 'Loop Arrow',
    category: 'doodle',
    defaultWidth: 96,
    defaultHeight: 56,
  },
  {
    key: 'doodle-squiggle',
    label: 'Wavy Underline',
    category: 'doodle',
    defaultWidth: 136,
    defaultHeight: 34,
  },
];
