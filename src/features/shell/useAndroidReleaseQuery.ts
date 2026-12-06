import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Linking } from 'react-native';
import { apkDownloadUrl, checkAndroidRelease, checksAndroidRelease, watchForReleaseCheck } from '@/core/updates/android-release';

export function useAndroidReleaseQuery() {
  const { data, refetch } = useQuery({
    queryKey: ['android-release'],
    queryFn: checkAndroidRelease,
    enabled: checksAndroidRelease,
    refetchInterval: 300000,
    refetchOnReconnect: 'always',
    retry: false,
  });
  const [dismissed, setDismissed] = useState<number>();
  const [downloadFailed, setDownloadFailed] = useState(false);

  useEffect(() => {
    if (checksAndroidRelease) return watchForReleaseCheck(() => void refetch());
  }, [refetch]);

  const release = data?.hasUpdate && data.release && (data.isMandatory || data.release.versionCode !== dismissed)
    ? data.release : null;
  return {
    release,
    mandatory: data?.isMandatory ?? false,
    downloadFailed,
    dismiss: () => setDismissed(release?.versionCode),
    download: async () => {
      const url = release && apkDownloadUrl(release.downloadPath);
      setDownloadFailed(false);
      if (!url) return;
      try {
        await Linking.openURL(url);
      } catch {
        setDownloadFailed(true);
      }
    },
  };
}
