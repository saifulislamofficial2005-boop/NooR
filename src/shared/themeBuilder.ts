export type ColorThemePresetId =
  | 'emerald'
  | 'kaaba_gold'
  | 'madinah_teal'
  | 'andalus_indigo'
  | 'makkah_rosewood'
  | 'olive_aqsa'
  | 'custom';

export type UiCornerStyle = 'soft' | 'crisp';

export interface ColorThemePreset {
  id: Exclude<ColorThemePresetId, 'custom'>;
  nameBn: string;
  nameEn: string;
  swatchHex: string;
  goldHex: string;
  light: {
    brandPrimary: string;
    brandPrimaryHover: string;
    brandDark: string;
    brandSoft: string;
    brandSoftStrong: string;
    heroFrom: string;
    heroVia: string;
    heroTo: string;
    accentGold: string;
    accentGoldSoft: string;
  };
  dark: {
    brandPrimary: string;
    brandPrimaryHover: string;
    brandDark: string;
    brandSoft: string;
    brandSoftStrong: string;
    heroFrom: string;
    heroVia: string;
    heroTo: string;
    accentGold: string;
    accentGoldSoft: string;
  };
}

export const COLOR_THEME_PRESETS: readonly ColorThemePreset[] = [
  {
    id: 'emerald',
    nameBn: 'মসজিদ পান্না (ক্লাসিক নূর)',
    nameEn: 'Masjid Emerald (Classic)',
    swatchHex: '#145A46',
    goldHex: '#C49A45',
    light: {
      brandPrimary: '#145A46',
      brandPrimaryHover: '#0E4737',
      brandDark: '#0B3D32',
      brandSoft: '#EAF3EE',
      brandSoftStrong: '#D7E9DF',
      heroFrom: '#0B3D32',
      heroVia: '#104E3E',
      heroTo: '#0A342B',
      accentGold: '#C49A45',
      accentGoldSoft: '#F7F0DF',
    },
    dark: {
      brandPrimary: '#2B8A6B',
      brandPrimaryHover: '#34A17D',
      brandDark: '#0B3D32',
      brandSoft: '#132A23',
      brandSoftStrong: '#1B3B31',
      heroFrom: '#0B3D32',
      heroVia: '#114A3B',
      heroTo: '#082C24',
      accentGold: '#D4AE5E',
      accentGoldSoft: '#2A2416',
    },
  },
  {
    id: 'kaaba_gold',
    nameBn: 'কাবা স্বর্ণালী ও অবসিডিয়ান',
    nameEn: 'Kaaba Gold & Obsidian',
    swatchHex: '#8C6214',
    goldHex: '#D4A537',
    light: {
      brandPrimary: '#8C6214',
      brandPrimaryHover: '#704E0E',
      brandDark: '#262018',
      brandSoft: '#F8F2E4',
      brandSoftStrong: '#EFE3C7',
      heroFrom: '#1E1A15',
      heroVia: '#2E261B',
      heroTo: '#191510',
      accentGold: '#B78420',
      accentGoldSoft: '#F7EED7',
    },
    dark: {
      brandPrimary: '#C99732',
      brandPrimaryHover: '#DAA842',
      brandDark: '#1E1912',
      brandSoft: '#2A2315',
      brandSoftStrong: '#3A301C',
      heroFrom: '#1A1611',
      heroVia: '#2B2318',
      heroTo: '#14110D',
      accentGold: '#E2B652',
      accentGoldSoft: '#2F2614',
    },
  },
  {
    id: 'madinah_teal',
    nameBn: 'মদিনা গভীর নীল-সবুজ',
    nameEn: 'Madinah Deep Teal',
    swatchHex: '#0F6270',
    goldHex: '#C49A45',
    light: {
      brandPrimary: '#0F6270',
      brandPrimaryHover: '#0B4D58',
      brandDark: '#0A3B45',
      brandSoft: '#E7F4F6',
      brandSoftStrong: '#D0E9ED',
      heroFrom: '#0A3B45',
      heroVia: '#0E515E',
      heroTo: '#08313A',
      accentGold: '#C49A45',
      accentGoldSoft: '#F7F0DF',
    },
    dark: {
      brandPrimary: '#2493A5',
      brandPrimaryHover: '#2DA7BB',
      brandDark: '#09343D',
      brandSoft: '#112A30',
      brandSoftStrong: '#173A42',
      heroFrom: '#09333C',
      heroVia: '#0E4854',
      heroTo: '#072830',
      accentGold: '#D4AE5E',
      accentGoldSoft: '#2A2416',
    },
  },
  {
    id: 'andalus_indigo',
    nameBn: 'আন্দালুসীয় রাজকীয় নীল',
    nameEn: 'Andalusian Royal Indigo',
    swatchHex: '#2C468C',
    goldHex: '#C79B42',
    light: {
      brandPrimary: '#2C468C',
      brandPrimaryHover: '#223770',
      brandDark: '#1A2B59',
      brandSoft: '#ECEFF8',
      brandSoftStrong: '#DAE1F3',
      heroFrom: '#17254E',
      heroVia: '#213670',
      heroTo: '#121D3F',
      accentGold: '#C79B42',
      accentGoldSoft: '#F8F1E1',
    },
    dark: {
      brandPrimary: '#4F71C8',
      brandPrimaryHover: '#6283D6',
      brandDark: '#16244A',
      brandSoft: '#18223C',
      brandSoftStrong: '#223055',
      heroFrom: '#162348',
      heroVia: '#203367',
      heroTo: '#111B38',
      accentGold: '#D9B15F',
      accentGoldSoft: '#2A2416',
    },
  },
  {
    id: 'makkah_rosewood',
    nameBn: 'মক্কা রোজউড ও মেরুন',
    nameEn: 'Makkah Rosewood',
    swatchHex: '#842C44',
    goldHex: '#C6963E',
    light: {
      brandPrimary: '#842C44',
      brandPrimaryHover: '#6B2136',
      brandDark: '#4E1726',
      brandSoft: '#F8ECEF',
      brandSoftStrong: '#F0D7DE',
      heroFrom: '#4A1624',
      heroVia: '#641F32',
      heroTo: '#3A111C',
      accentGold: '#C6963E',
      accentGoldSoft: '#F8F0DF',
    },
    dark: {
      brandPrimary: '#C0516E',
      brandPrimaryHover: '#D16380',
      brandDark: '#471523',
      brandSoft: '#301820',
      brandSoftStrong: '#42202B',
      heroFrom: '#421420',
      heroVia: '#5B1C2D',
      heroTo: '#330F19',
      accentGold: '#D7AD5A',
      accentGoldSoft: '#2A2416',
    },
  },
  {
    id: 'olive_aqsa',
    nameBn: 'আল-আকসা জয়তুন সবুজ',
    nameEn: 'Al-Aqsa Olive Heritage',
    swatchHex: '#466424',
    goldHex: '#C2963E',
    light: {
      brandPrimary: '#466424',
      brandPrimaryHover: '#364E1B',
      brandDark: '#2B3E15',
      brandSoft: '#EEF4E6',
      brandSoftStrong: '#DFEACf',
      heroFrom: '#293B14',
      heroVia: '#38501C',
      heroTo: '#213010',
      accentGold: '#C2963E',
      accentGoldSoft: '#F7F0DF',
    },
    dark: {
      brandPrimary: '#739D42',
      brandPrimaryHover: '#84B052',
      brandDark: '#263712',
      brandSoft: '#1D2914',
      brandSoftStrong: '#28381B',
      heroFrom: '#243512',
      heroVia: '#334A19',
      heroTo: '#1B280D',
      accentGold: '#D4AE5E',
      accentGoldSoft: '#2A2416',
    },
  },
];

export function isValidHexColor(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex(h: number, s: number, l: number): string {
  const sNorm = Math.min(100, Math.max(0, s)) / 100;
  const lNorm = Math.min(100, Math.max(0, l)) / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (val: number) =>
    Math.round((val + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function deriveCustomPalette(hex: string) {
  const safeHex = isValidHexColor(hex) ? hex : '#145A46';
  const { h, s } = hexToHsl(safeHex);
  const sat = Math.min(72, Math.max(28, s));

  return {
    light: {
      brandPrimary: hslToHex(h, sat, 28),
      brandPrimaryHover: hslToHex(h, sat, 22),
      brandDark: hslToHex(h, sat, 18),
      brandSoft: hslToHex(h, Math.min(45, sat), 94),
      brandSoftStrong: hslToHex(h, Math.min(45, sat), 88),
      heroFrom: hslToHex(h, Math.min(62, sat), 17),
      heroVia: hslToHex(h, Math.min(65, sat), 23),
      heroTo: hslToHex(h, Math.min(60, sat), 14),
      accentGold: '#C49A45',
      accentGoldSoft: '#F7F0DF',
    },
    dark: {
      brandPrimary: hslToHex(h, Math.min(68, sat), 46),
      brandPrimaryHover: hslToHex(h, Math.min(70, sat), 53),
      brandDark: hslToHex(h, Math.min(60, sat), 18),
      brandSoft: hslToHex(h, Math.min(42, sat), 15),
      brandSoftStrong: hslToHex(h, Math.min(45, sat), 21),
      heroFrom: hslToHex(h, Math.min(60, sat), 15),
      heroVia: hslToHex(h, Math.min(62, sat), 21),
      heroTo: hslToHex(h, Math.min(58, sat), 12),
      accentGold: '#D4AE5E',
      accentGoldSoft: '#2A2416',
    },
  };
}

export function resolveThemeTokens(
  presetId: ColorThemePresetId,
  customHex: string,
  mode: 'light' | 'dark'
) {
  if (presetId === 'custom') {
    const custom = deriveCustomPalette(customHex);
    return mode === 'dark' ? custom.dark : custom.light;
  }
  const preset = COLOR_THEME_PRESETS.find((p) => p.id === presetId) ?? COLOR_THEME_PRESETS[0];
  return mode === 'dark' ? preset.dark : preset.light;
}
