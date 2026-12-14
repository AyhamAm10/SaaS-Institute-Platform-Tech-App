import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appBrand } from '@/core/brand/app-brand';
import { darkTokens } from '@/core/theme/tokens';
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { AppRoot, BrandSplash } from '@/components';
import { restoreSession } from '@/core/auth/actions';
import { watchForUpdates } from '@/core/updates/ota';
import { useSession } from '@/core/auth/store';
import { enforceRTL } from '@/core/layout/rtl';
import { ar } from '@/core/strings/ar';
import { useAppFonts } from '@/core/theme/fonts';
import { useTheme } from '@/core/theme/ThemeProvider';
import { useAndroidReleaseQuery } from './useAndroidReleaseQuery';
import { AndroidUpdateView } from './ui/AndroidUpdateView';

enforceRTL();
void SplashScreen.preventAutoHideAsync();

/** Splash while the session and fonts load, then the signed-out or signed-in navigators. */
function SessionGate() {
  const status = useSession((s) => s.status);
  const theme = useTheme();
  const isLogin = status === 'signedOut';
  const footerTheme = isLogin ? darkTokens : theme;
  const insets = useSafeAreaInsets();
  const fontsReady = useAppFonts();
  const update = useAndroidReleaseQuery();

  useEffect(() => {
    void restoreSession();
  }, []);
  // Design and logic updates arrive over the air (no new build needed)
  useEffect(() => watchForUpdates(), []);
  useEffect(() => {
    if (fontsReady) void SplashScreen.hideAsync();
  }, [fontsReady]);

  if (status === 'restoring' || !fontsReady) return <BrandSplash label={ar.auth.restoring} />;
  return (
    <>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
      <Stack.Protected guard={status === 'signedOut'}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'mustChangePassword'}>
        <Stack.Screen name="change-password" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'signedIn'}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
    <Text style={[styles.credit, {
      backgroundColor: isLogin ? appBrand.ink : theme.bg,
      color: footerTheme.textSecondary,
      paddingBottom: Math.max(insets.bottom, 8),
    }]}>
      {'تصميم وتطوير '}
      <Text style={{ color: footerTheme.brandAccentText }}>{'\u2066Ayham Ashram\u2069'}</Text>
    </Text>
    {update.release && <AndroidUpdateView {...update} release={update.release} />}
    </>
  );
}

const styles = StyleSheet.create({
  credit: {
    fontFamily: 'Alexandria_700Bold',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    writingDirection: 'rtl',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
});

/** Root of the app: providers (theme, server cache, gestures), then the session gate. */
export function RootController() {
  return (
    <AppRoot>
      <SessionGate />
    </AppRoot>
  );
}
