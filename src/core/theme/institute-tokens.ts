import type { InstituteBranding } from '@/core/brand/useInstituteBranding';
import type { ThemeTokens } from './tokens.types';

const CHANNELS = [1, 3, 5];
const channelAt = (color: string, index: number) => Number.parseInt(color.slice(index, index + 2), 16);
const mix = (color: string, end: string, ratio: number) => '#' + CHANNELS.map((i) =>
  Math.round(channelAt(color, i) * (1 - ratio) + channelAt(end, i) * ratio).toString(16).padStart(2, '0')).join('');

function foreground(color: string) {
  const luminance = CHANNELS.map((i) => channelAt(color, i) / 255)
    .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  return luminance > 0.179 ? '#000000' : '#FFFFFF';
}

export function instituteTokens(base: ThemeTokens, scheme: 'light' | 'dark', brand?: InstituteBranding, fallback?: Pick<InstituteBranding, 'primaryColor' | 'secondaryColor'>): ThemeTokens {
  const hex = /^#[0-9a-f]{6}$/i;
  const hasCustomPalette = brand && hex.test(brand.primaryColor) && hex.test(brand.secondaryColor) &&
    !(brand.primaryColor.toUpperCase() === '#141416' && brand.secondaryColor.toUpperCase() === '#F16726');
  const palette = hasCustomPalette ? brand : fallback;
  if (!palette) return base;
  const primary = palette.primaryColor.toUpperCase();
  const accent = palette.secondaryColor.toUpperCase();
  if (primary === '#141416' && accent === '#F16726') return base;
  const dark = scheme === 'dark';
  const action = dark ? mix(primary, '#FFFFFF', 0.55) : primary;
  const alpha = (opacity: number) => `rgba(${CHANNELS.map((i) => channelAt(accent, i)).join(', ')}, ${opacity})`;
  return {
    ...base,
    brandPrimary: action,
    onBrandPrimary: foreground(action),
    brandPrimaryHover: mix(action, foreground(action), 0.12),
    brandAccent: accent,
    onBrandAccent: foreground(accent),
    brandAccentText: mix(accent, dark ? '#FFFFFF' : '#000000', 0.55),
    brandAccentHover: mix(accent, dark ? '#FFFFFF' : '#000000', 0.14),
    brandAccentSoft: alpha(0.12),
    brandAccentRing: alpha(0.3),
    inputFocusBorder: dark ? accent : primary,
    brandGlow: `0 12px 24px -10px ${alpha(0.7)}`,
    blobStart: mix(accent, '#FFFFFF', 0.25),
    blobMid: accent,
    blobEnd: mix(accent, '#000000', 0.45),
    ringStart: mix(accent, '#FFFFFF', 0.25),
    ringMid: accent,
    ringEnd: mix(accent, '#000000', 0.23),
  };
}
