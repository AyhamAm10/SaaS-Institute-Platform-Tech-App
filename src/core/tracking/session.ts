import * as Location from 'expo-location';
import { Platform } from 'react-native';
import { kvDelete, kvGet, kvSet } from '../storage/kv';

export const task = 'alsalam-location';
const key = 'sharing-session';
export interface Session { sessionId: string; expiresAt: number | null }
export const saveSession = (session: Session) => kvSet(key, JSON.stringify(session));
export async function session(): Promise<Session | null> {
  const raw = await kvGet(key);
  return raw ? JSON.parse(raw) : null;
}

export async function stopLocal() {
  await kvDelete(key);
  if (Platform.OS === 'android' && await Location.hasStartedLocationUpdatesAsync(task)) {
    await Location.stopLocationUpdatesAsync(task);
  }
}
