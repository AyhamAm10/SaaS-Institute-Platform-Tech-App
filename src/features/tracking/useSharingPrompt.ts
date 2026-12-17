import { useEffect } from 'react';
import { Alert, AppState, Platform } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/core/api/client';
import { useSession } from '@/core/auth/store';
import { kvGet, kvSet } from '@/core/storage/kv';
import { tracking as labels } from '@/core/strings/tracking';
import { localExpiry, resumeSharing, retryStop, startSharing } from '@/core/tracking/location';
import { stopLocal } from '@/core/tracking/session';

export function useSharingPrompt() {
  const me = useSession(s => s.me);
  const client = useQueryClient();
  useEffect(() => {
    if (Platform.OS !== 'android' || !me) return;
    const owner = me.teacher.id;
    let mounted = true;
    const current = () => mounted && useSession.getState().me === me;
    async function prepare() {
      const { data } = await api.get<{ enabled: boolean; version?: number }>('/tracking/status');
      if (!current()) return;
      if (!data.enabled) return stopLocal();
      if (!data.version || await resumeSharing() || await localExpiry()) return;
      const key = ['location-choice', me?.institute.id, owner, data.version].join('-');
      if (await kvGet(key) || !current() || AppState.currentState !== 'active') return;
      async function enable() {
        if (!current()) return;
        const message = await startSharing(current).catch(() => labels.failed);
        if (!current()) return;
        if (message) Alert.alert(labels.title, message);
        await client.invalidateQueries({ queryKey: ['tracking', 'device'] });
      }
      Alert.alert(labels.title, labels.note, [
        { text: labels.later, style: 'cancel', onPress: () => void kvSet(key, 'later') },
        { text: labels.start, onPress: () => {
          void kvSet(key, 'asked');
          void enable();
        } },
      ]);
    }
    const flush = () => { void retryStop().catch(() => undefined); };
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active' && current()) flush();
    });
    flush();
    void prepare().catch(() => undefined);
    return () => { mounted = false; listener.remove(); };
  }, [me, client]);
}
