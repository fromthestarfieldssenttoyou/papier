import {CoverTemplate, ThemeSwatch} from '../types/papier';

export const PRESET_THEME_SWATCHES: ThemeSwatch[] = [
  {
    id: 'pink',
    name: 'Pink',
    swatchColor: '#F5CAD6',
    tintBg: '#FDEFF3',
    tintLight: '#FFF7F9',
    tintBorder: '#E9B9C7',
    ledgeColor: '#FBE5EC',
    pillBg: '#FDF2F6',
    pillHover: '#FCE5ED',
    textAccent: '#9A546A',
  },
  {
    id: 'grey',
    name: 'Grey',
    swatchColor: '#D8D4D1',
    tintBg: '#F3F2F0',
    tintLight: '#FAF9F8',
    tintBorder: '#C7C2BE',
    ledgeColor: '#ECEAE8',
    pillBg: '#F5F4F2',
    pillHover: '#EAE8E5',
    textAccent: '#5D5551',
  },
  {
    id: 'blue',
    name: 'Blue',
    swatchColor: '#C5DCF2',
    tintBg: '#EEF5FC',
    tintLight: '#F7FAFE',
    tintBorder: '#B1CDE8',
    ledgeColor: '#E3EFFB',
    pillBg: '#F0F6FD',
    pillHover: '#E2EEFB',
    textAccent: '#486C8F',
  },
  {
    id: 'mint',
    name: 'Mint',
    swatchColor: '#C4E8D4',
    tintBg: '#ECF8F1',
    tintLight: '#F6FCF8',
    tintBorder: '#ADD9C1',
    ledgeColor: '#E0F3E8',
    pillBg: '#EEF9F3',
    pillHover: '#E0F4E9',
    textAccent: '#45765D',
  },
  {
    id: 'coral',
    name: 'Coral',
    swatchColor: '#F7C2B7',
    tintBg: '#FDF0ED',
    tintLight: '#FFF8F6',
    tintBorder: '#EBB0A4',
    ledgeColor: '#FBE4DF',
    pillBg: '#FDF2EF',
    pillHover: '#FCE4DE',
    textAccent: '#9C5549',
  },
  {
    id: 'peach',
    name: 'Peach',
    swatchColor: '#FAD4B4',
    tintBg: '#FEF4EC',
    tintLight: '#FFFAF6',
    tintBorder: '#ECC09B',
    ledgeColor: '#FCE9D8',
    pillBg: '#FEF5EE',
    pillHover: '#FCEAD9',
    textAccent: '#96623B',
  },
  {
    id: 'butter',
    name: 'Butter',
    swatchColor: '#F8E8AE',
    tintBg: '#FEF9E8',
    tintLight: '#FFFDF5',
    tintBorder: '#E7D594',
    ledgeColor: '#FCF3D1',
    pillBg: '#FEF9EA',
    pillHover: '#FCF3D2',
    textAccent: '#826F32',
  },
  {
    id: 'lilac',
    name: 'Lilac',
    swatchColor: '#DCCAF4',
    tintBg: '#F4EFFD',
    tintLight: '#FAF8FE',
    tintBorder: '#CAB4E9',
    ledgeColor: '#ECE3FB',
    pillBg: '#F5F0FD',
    pillHover: '#EAE0FA',
    textAccent: '#6A538C',
  },
];

function hexToRgb(hex: string): {r: number; g: number; b: number} {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function mixWithWhite(hex: string, ratio: number): string {
  const {r, g, b} = hexToRgb(hex);
  const mr = Math.round(r * ratio + 255 * (1 - ratio));
  const mg = Math.round(g * ratio + 255 * (1 - ratio));
  const mb = Math.round(b * ratio + 255 * (1 - ratio));
  return `#${[mr, mg, mb].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function darkenHex(hex: string, factor: number): string {
  const {r, g, b} = hexToRgb(hex);
  const dr = Math.max(40, Math.round(r * factor));
  const dg = Math.max(36, Math.round(g * factor));
  const db = Math.max(34, Math.round(b * factor));
  return `#${[dr, dg, db].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function createCustomSwatch(hexColor: string, name = 'Custom'): ThemeSwatch {
  return {
    id: `custom-${hexColor.toLowerCase()}`,
    name,
    swatchColor: mixWithWhite(hexColor, 0.45),
    tintBg: mixWithWhite(hexColor, 0.18),
    tintLight: mixWithWhite(hexColor, 0.08),
    tintBorder: mixWithWhite(hexColor, 0.55),
    ledgeColor: mixWithWhite(hexColor, 0.24),
    pillBg: mixWithWhite(hexColor, 0.16),
    pillHover: mixWithWhite(hexColor, 0.28),
    textAccent: darkenHex(hexColor, 0.52),
    isCustom: true,
  };
}

export const SPINE_COLORS = [
  {name: 'Blush', color: '#F7DDE4'},
  {name: 'Mist Blue', color: '#DCE8F5'},
  {name: 'Cream', color: '#F5F2EA'},
  {name: 'Matcha', color: '#D7EAD9'},
  {name: 'Lilac', color: '#E6DCF5'},
  {name: 'Butter', color: '#F8ECC6'},
  {name: 'Peach', color: '#F8DFCE'},
  {name: 'Warm Grey', color: '#E3DFDC'},
];

export const COVER_TEMPLATES: {
  id: CoverTemplate;
  label: string;
  description: string;
}[] = [
  {id: 'polaroid-ribbon', label: 'Ribbon Polaroid', description: 'Classic framed snapshot with bows'},
  {id: 'floral', label: 'Pressed Floral', description: 'Botanical wildflower meadow'},
  {id: 'gingham', label: 'Picnic Gingham', description: 'Soft woven pastel check'},
  {id: 'matcha', label: 'Matcha Latte', description: 'Sage & cream cafe aesthetic'},
  {id: 'clouds', label: 'Daydream Clouds', description: 'Airy sky & floating clouds'},
];
