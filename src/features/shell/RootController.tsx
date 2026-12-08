import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { channel } from 'expo-updates';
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
    {channel === 'institutes' && (
      <Text style={{
        backgroundColor: theme.bg, color: theme.textPrimary, fontSize: 10,
        textAlign: 'center', writingDirection: 'ltr', paddingTop: 4, paddingBottom: Math.max(insets.bottom, 4),
      }}>
        Developed by Ayham Ashram
      </Text>
    )}
    {update.release && <AndroidUpdateView {...update} release={update.release} />}
    </>
  );
}

/** Root of the app: providers (theme, server cache, gestures), then the session gate. */
export function RootController() {
  return (
    <AppRoot>
      <SessionGate />
    </AppRoot>
  );
}
