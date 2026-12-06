import type { ReactNode } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MAX_WIDTH, radius, space } from '@/core/theme/metrics';
import { useTheme } from '@/core/theme/ThemeProvider';

export function AvailabilityModal({ children, onClose, label }: {
  children: ReactNode;
  onClose?: () => void;
  label: string;
}) {
  const theme = useTheme();
  return (
    <Modal visible animationType="fade" onRequestClose={() => onClose?.()} accessibilityLabel={label}>
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: space.xl }}>
          <View style={{
            width: '100%', maxWidth: MAX_WIDTH, borderRadius: radius.xl, backgroundColor: theme.surfaceSolid,
            borderColor: theme.border, borderWidth: 1, padding: space.xl, boxShadow: theme.elev2,
          }}>
            {children}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
