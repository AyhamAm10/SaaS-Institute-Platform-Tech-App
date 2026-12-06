import { Avatar, BrandMark, Row, Stack, StatusPill, Surface, Text } from '@/components';
import type { TeacherMe } from '@/core/api/types';
import { ar } from '@/core/strings/ar';
import { useTheme } from '@/core/theme/ThemeProvider';

/** Who I am: name, specialization, phone, branches and the current academic year. */
export function ProfileCard({ me }: { me: TeacherMe }) {
  const { teacher, branches, academicYear } = me;
  const { institute } = useTheme();
  return (
    <Surface variant="hero" gap="md">
      <Row gap="md">
        <Avatar name={teacher.fullName} size="lg" />
        <Stack fill gap="none">
          <Text variant="heading" numberOfLines={1}>{teacher.fullName}</Text>
          {teacher.specialization ? <Text variant="caption" tone="secondary">{teacher.specialization}</Text> : null}
          <Text variant="caption" tone="muted" tabular>{teacher.phone}</Text>
        </Stack>
      </Row>
      {institute && <Row gap="sm"><BrandMark /><Text variant="label">{institute.name}</Text></Row>}
      <Row gap="sm" wrap>
        {branches.map((b) => <StatusPill key={b.id} label={b.name} tone="info" icon="location" />)}
        {academicYear ? <StatusPill label={`${ar.more.year} ${academicYear.name}`} tone="accent" icon="school" /> : null}
      </Row>
    </Surface>
  );
}
