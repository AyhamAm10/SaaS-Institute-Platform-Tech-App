import { Image } from 'react-native';
import { useState } from 'react';
import { BRAND } from '@/core/brand';
import { channel } from 'expo-updates';
import { BRAND_LOGO, INSTITUTES_LOGO } from '@/core/brand/logo';
import { radius } from '@/core/theme/metrics';
import { useTheme } from '@/core/theme/ThemeProvider';
import { Box } from '../layout';

const SIZE = { sm: 40, lg: 88, xl: 120 } as const;

interface Props { size?: keyof typeof SIZE; glow?: boolean }

/** The institute logo on its ink tile. Identity comes from `core/brand` only. */
export function BrandMark({ size = 'sm', glow }: Props) {
  const theme = useTheme();
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const logo = theme.institute?.logoUrl;
  const remoteLogo = logo?.startsWith('https://') && logo !== failedLogo ? logo : null;
  const source = remoteLogo ? { uri: remoteLogo } : channel === 'institutes' ? INSTITUTES_LOGO : BRAND_LOGO;
  const px = SIZE[size];
  return (
    <Box
      width={px} height={px} accessible accessibilityRole="image" accessibilityLabel={theme.institute?.name ?? (channel === 'institutes' ? 'شعار تطبيق الأساتذة' : BRAND.logoLabel)}
      style={{ borderRadius: px * 0.28 > radius.xl ? radius.xl : px * 0.28, overflow: 'hidden', backgroundColor: BRAND.ink, ...(glow && { boxShadow: theme.brandGlow }) }}
    >
      <Image source={source} onError={() => setFailedLogo(logo ?? null)} style={{ width: px, height: px }} resizeMode={remoteLogo ? 'contain' : 'cover'} />
    </Box>
  );
}
