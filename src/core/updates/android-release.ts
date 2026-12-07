import { nativeApplicationVersion, nativeBuildVersion } from 'expo-application';
import { channel } from 'expo-updates';
import { addNetworkStateListener } from 'expo-network';
import { AppState, Platform } from 'react-native';
import { get } from '@/core/api/client';
import { API_BASE_URL } from '@/core/api/config';

const APP = channel === 'institutes' ? 'institute-teacher' : 'teacher';
const installedCode = Number(nativeBuildVersion);
export const installedVersion = nativeApplicationVersion ?? String(installedCode);
export const checksAndroidRelease = Platform.OS === 'android' && (channel === 'preview' || channel === 'institutes') &&
  !__DEV__ && Number.isSafeInteger(installedCode) && installedCode > 0;

export interface AndroidReleaseCheck {
  hasUpdate: boolean;
  isMandatory: boolean;
  release: { version: string; versionCode: number; releaseNotes: string; size: number; downloadPath: string } | null;
}

export function checkAndroidRelease(): Promise<AndroidReleaseCheck> {
  return get<AndroidReleaseCheck>('/app-releases/check', { app: APP, versionCode: installedCode });
}

export function apkDownloadUrl(path: string) {
  return /^\/app-releases\/((?:institute-)?(?:parents|teacher))\/download\?versionCode=\d+$/.test(path) ? `${API_BASE_URL}${path}` : null;
}

export function watchForReleaseCheck(callback: () => void) {
  const lifecycle = AppState.addEventListener('change', (state) => {
    if (state === 'active') callback();
  });
  const network = addNetworkStateListener((state) => {
    if (AppState.currentState === 'active' && state.isConnected && state.isInternetReachable !== false) callback();
  });
  return () => {
    lifecycle.remove();
    network.remove();
  };
}
