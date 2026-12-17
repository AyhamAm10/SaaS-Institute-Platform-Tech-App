import { Button, Stack, Surface, Text } from '@/components';
import type { TeacherLedger } from '@/core/api/payroll.api';
import { payroll as labels } from '@/core/strings/payroll';

type Props = { name: string; visible: boolean; data?: TeacherLedger | null;
  error: boolean; loading: boolean; toggle: () => void; retry: () => void };
const amount = (n: number, currency?: string) => n.toLocaleString('en-US') + ' ' + currency;

export function PayrollView({ name, visible, data, error, loading, toggle, retry }: Props) {
  const entries = data?.entries.filter(e => labels.kinds[e.kind]).slice(0, 10) ?? [];
  return <Surface gap="sm">
    <Surface.Header><Text variant="heading">{labels.title} · {name}</Text></Surface.Header>
    <Button label={visible ? labels.hide : labels.open} variant="ghost" onPress={toggle} loading={loading} />
    {visible && error && <Button label={labels.retry} onPress={retry} />}
    {visible && !error && !loading && <>
      {data === null && <Text tone="muted">{labels.off}</Text>}
      {data && !data.statements.length && <Text tone="muted">{labels.empty}</Text>}
      {data?.statements.map(s => <Stack key={s.currency} gap="sm">
        <Text variant="heading">{labels.due} · {amount(s.due,s.currency)}</Text>
        <Text tone="muted">{labels.advance} · {amount(s.advance,s.currency)}</Text>
        {s.months.map(m => <Text key={m.month} variant="caption">
          {m.month} · {labels.earned} {amount(m.earned,s.currency)} · {labels.due} {amount(m.due,s.currency)}
        </Text>)}
      </Stack>)}
      {entries.length > 0 && <Text variant="heading">{labels.history}</Text>}
      {entries.map(e => <Text key={e.id} tone="muted">
        {e.day} · {labels.kinds[e.kind]} · {amount(e.details.amount ?? 0,e.details.currency)}
        {e.reversed ? ' · ' + labels.reversed : ''}
      </Text>)}
    </>}
  </Surface>;
}
