import { useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, Surface as Card, Text } from '@/components';
import { api } from '@/core/api/client';
import { tracking as labels } from '@/core/strings/tracking';
import { onSharingEnded, localExpiry, startSharing, stopSharing } from '@/core/tracking/location';
import { stopLocal } from '@/core/tracking/session';

export function TrackingController() {
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const listener = AppState.addEventListener('change', state => setActive(state === 'active'));
    return () => listener.remove();
  }, []);
  return focused ? <TrackingPanel active={active} /> : null;
}

function TrackingPanel({ active }: { active: boolean }) {
  const status = useQuery({
    queryKey: ['tracking', 'status'],
    enabled: active, staleTime: 0, gcTime: 0, retry: false,
    queryFn: async () => {
      const { data } = await api.get<{ enabled: boolean }>('/tracking/status');
      if (!data.enabled) await stopLocal().catch(() => undefined);
      return data.enabled;
    },
  });
  const local = useQuery({
    queryKey: ['tracking', 'device'], queryFn: localExpiry, gcTime: 0,
    enabled: active, staleTime: 0,
  });
  useEffect(() => onSharingEnded(disabled => {
    void local.refetch();
    if (disabled) void status.refetch();
  }), [local.refetch, status.refetch]);
  const sharing = useMutation({
    mutationFn: async (stop: boolean) => {
      if (!stop) return startSharing();
      await stopSharing();
      return '';
    },
    retry: false,
    onSettled: async result => {
      await local.refetch();
      if (result === labels.off) await status.refetch();
    },
  });
  const expiry = local.data;
  const off = status.data === false;
  useEffect(() => {
    if (typeof expiry !== 'number' || off) return;
    const timer = setTimeout(() => void local.refetch(), Math.max(0, expiry - Date.now()));
    return () => clearTimeout(timer);
  }, [off, expiry, local.refetch]);

  return (
    <Card gap="sm">
      <Text variant="heading" accessibilityRole="header">
        {labels.title}
      </Text>
      {off ? <Text tone="muted">{labels.off}</Text> : null}
      {status.isError ? <Button label={labels.retry} onPress={() => void status.refetch()} /> : null}
      {!off && (expiry || status.data) ? (
        Platform.OS !== 'android' ? <Text tone="muted">{labels.unsupported}</Text> : <>
          <Text variant="caption" tone="muted">{labels.note}</Text>
          {expiry === true ? <Text>{labels.active}</Text> : expiry ? <Text>{labels.until} {new Date(expiry).toLocaleTimeString('ar')}</Text> : null}
          {sharing.isError || sharing.data ? (
            <Text tone="muted">{sharing.isError ? labels.failed : sharing.data}</Text>
          ) : null}
          <Button label={expiry ? labels.stop : labels.start} loading={sharing.isPending}
            disabled={!expiry && (off || local.isPending || status.isError)}
            onPress={() => sharing.mutate(Boolean(expiry))} />
        </>
      ) : null}
    </Card>
  );
}
