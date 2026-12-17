import { useSharingPrompt } from '@/features/tracking/useSharingPrompt';
import { TabsController } from '@/features/shell';

export default function TabsLayout() {
  useSharingPrompt();
  return <TabsController />;
}
