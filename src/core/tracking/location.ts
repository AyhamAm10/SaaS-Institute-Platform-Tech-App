import { isAxiosError } from 'axios';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';
import { api } from '../api/client';
import { useSession } from '../auth/store';
import { kvDelete, kvGet, kvSet } from '../storage/kv';
import { currentTokens, loadTokens } from '../storage/tokens';
import { tracking as labels } from '../strings/tracking';
import { saveSession, session, stopLocal, task, type Session } from './session';

type Listener = (disabled: boolean) => void;
const listeners = new Set<Listener>();
export function onSharingEnded(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

async function endTask(disabled = false) {
  await stopLocal();
  listeners.forEach(listener => listener(disabled));
}

let lastSent = 0;
let sending = false;
async function upload(location: Location.LocationObject) {
  const active = await session();
  if (!active || (active.expiresAt != null && active.expiresAt <= Date.now())) return endTask();
  if (sending || Date.now() - lastSent < 55000) return;
  sending = true;
  try {
    if (!(currentTokens() ?? await loadTokens())) return await stopLocal();
    if ((await session())?.sessionId !== active.sessionId) return;
    const { latitude, longitude, accuracy } = location.coords;
    lastSent = Date.now();
    const { data } = await api.post<{ active: boolean; enabled: boolean }>('/tracking/point', {
      sessionId: active.sessionId, latitude, longitude, accuracy: accuracy ?? 0,
      capturedAt: Math.round(location.timestamp),
    });
    if (!data.active && (await session())?.sessionId === active.sessionId) await endTask(!data.enabled);
  } catch (error) {
    if (isAxiosError(error) && [401, 403, 404].includes(error.response?.status ?? 0)
      && (await session())?.sessionId === active.sessionId) await endTask();
  } finally {
    sending = false;
  }
}

if (Platform.OS === 'android') {
  TaskManager.defineTask<{ locations: Location.LocationObject[] }>(task, async ({ data, error }) => {
    if (error) {
      if (!(await Location.getBackgroundPermissionsAsync()).granted) {
        await stopSharing().catch(() => undefined);
        listeners.forEach(listener => listener(false));
      }
      return;
    }
    const fix = data?.locations?.at(-1);
    if (fix) await upload(fix).catch(() => undefined);
  });
}

function stopKey() {
  const me = useSession.getState().me;
  return ['sharing-pending-stop', me?.institute.id, me?.teacher.id].join('-');
}
export async function retryStop(pendingStop = stopKey()) {
  const sessionId = await kvGet(pendingStop);
  if (!sessionId) return;
  await api.post('/tracking/stop', { sessionId });
  if (await kvGet(pendingStop) === sessionId) await kvDelete(pendingStop);
}

export async function stopSharing() {
  const pendingStop = stopKey();
  const current = await session();
  if (current) {
    await kvSet(pendingStop, current.sessionId);
    await stopLocal();
  }
  await retryStop(pendingStop);
}

export async function startSharing(stillSignedIn = () => true) {
  if (!(await Location.hasServicesEnabledAsync()) ||
      !(await Notifications.requestPermissionsAsync()).granted ||
      !(await Location.requestForegroundPermissionsAsync()).granted ||
      !(await Location.requestBackgroundPermissionsAsync()).granted) return labels.permission;
  if (!stillSignedIn()) return labels.failed;
  const { data } = await api.post<Session & { enabled: boolean }>('/tracking/start?mode=continuous');
  if (!data.enabled) return labels.off;
  return runSharing(data);
}

async function runSharing(data: Session) {
  const { sessionId, expiresAt } = data;
  try {
    await saveSession({ sessionId, expiresAt });
    if ((await session())?.sessionId !== data.sessionId || !currentTokens()) {
      await stopLocal();
      return labels.failed;
    }
    lastSent = 0;
    await Location.startLocationUpdatesAsync(task, {
      accuracy: Location.Accuracy.High, timeInterval: 60000, distanceInterval: 0,
      foregroundService: {
        notificationTitle: labels.title, notificationBody: labels.notification,
        killServiceOnDestroy: false,
      },
    });
    return '';
  } catch (error) {
    await stopSharing().catch(() => undefined);
    throw error;
  }
}

export async function resumeSharing() {
  const active = await session();
  if (!active || active.expiresAt !== null) return false;
  if (await Location.hasStartedLocationUpdatesAsync(task)) return true;
  if (!(await Location.getBackgroundPermissionsAsync()).granted ||
      !(await Location.getForegroundPermissionsAsync()).granted ||
      !(await Notifications.getPermissionsAsync()).granted) {
    await stopSharing();
    return false;
  }
  if ((await session())?.sessionId === active.sessionId) await runSharing(active);
  return true;
}

export async function localExpiry() {
  const active = await session();
  if (!active) return null;
  if ((active.expiresAt != null && active.expiresAt <= Date.now()) || !(await Location.hasStartedLocationUpdatesAsync(task))) {
    await stopLocal();
    return null;
  }
  return active.expiresAt ?? true;
}
