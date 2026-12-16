import { Button, Chip, Row, Stack, Text } from '@/components';
import { ar } from '@/core/strings/ar';
import { useExamsMirror } from '../store/exams.store';

export function ExamSupervisionFields() {
  const options = useExamsMirror('supervisorOptions');
  const failed = useExamsMirror('supervisorOptionsFailed');
  const retry = useExamsMirror('retrySupervisorOptions');
  const editing = useExamsMirror('editing');
  const form = useExamsMirror('form');
  const errors = useExamsMirror('formErrors');
  const setField = useExamsMirror('setField');

  if (!options) {
    return failed ? (
      <Stack gap="xs">
        <Text tone="danger">{ar.exams.supervisorsLoadError}</Text>
        <Button label={ar.exams.retrySupervisors} variant="ghost" onPress={() => void retry()} />
      </Stack>
    ) : null;
  }

  const unavailable = (editing?.supervisors ?? [])
    .filter(({ id }) => form.supervisorIds.includes(id) && !options.some((entry) => entry.id === id))
    .map(({ id, fullName }) => ({ id, fullName: ar.exams.inactiveSupervisor(fullName) }));

  return (
    <Stack gap="sm" align="start">
      <Chip label={ar.exams.supervision} selected={form.needsSupervision}
        onPress={() => setField('needsSupervision', !form.needsSupervision)} />
      {form.needsSupervision ? (
        <Stack gap="xs">
          <Text variant="label">{ar.exams.supervisors}</Text>
          {options.length === 0 ? <Text tone="secondary">{ar.exams.noSupervisors}</Text> : null}
          <Row wrap gap="sm">
            {[...options, ...unavailable].map(({ id, fullName }) => {
              const selected = form.supervisorIds.includes(id);
              return <Chip key={id} label={fullName} selected={selected}
                onPress={() => setField('supervisorIds', selected
                  ? form.supervisorIds.filter((value) => value !== id)
                  : [...form.supervisorIds, id])} />;
            })}
          </Row>
          {errors.supervisorIds ? <Text tone="danger">{errors.supervisorIds}</Text> : null}
        </Stack>
      ) : null}
    </Stack>
  );
}
