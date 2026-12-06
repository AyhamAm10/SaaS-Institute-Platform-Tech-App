import { AvailabilityModal, BrandMark, Button, Stack, Text } from '@/components';
import { androidUpdate as copy } from '@/core/strings/android-update';
import { installedVersion, type AndroidReleaseCheck } from '@/core/updates/android-release';

interface Props {
  release: NonNullable<AndroidReleaseCheck['release']>;
  mandatory: boolean;
  downloadFailed: boolean;
  download: () => Promise<void>;
  dismiss: () => void;
}

export function AndroidUpdateView({ release, mandatory, downloadFailed, download, dismiss }: Props) {
  const title = mandatory ? copy.required : copy.available;
  return (
    <AvailabilityModal label={title} onClose={mandatory ? undefined : dismiss}>
      <Stack gap="lg">
        <BrandMark size="lg" glow />
        <Text variant="title" accessibilityRole="header">{title}</Text>
        <Stack gap="sm">
          <Text>{copy.current} {installedVersion}</Text>
          <Text>{copy.latest} {release.version}</Text>
          <Text>{copy.size} {(release.size / (1024 * 1024)).toFixed(1)} {copy.megabytes}</Text>
        </Stack>
        <Stack gap="sm">
          <Text variant="label">{copy.notes}</Text>
          <Text>{release.releaseNotes}</Text>
        </Stack>
        {downloadFailed && <Text tone="danger" accessibilityRole="alert">{copy.failed}</Text>}
        <Button label={copy.install} variant="accent" onPress={() => void download()} />
        {!mandatory && <Button label={copy.later} variant="ghost" onPress={dismiss} />}
      </Stack>
    </AvailabilityModal>
  );
}
