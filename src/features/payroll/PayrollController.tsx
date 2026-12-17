import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { fetchMyPayroll } from '@/core/api/payroll.api';
import type { TeacherMe } from '@/core/api/types';
import { PayrollView } from './ui/PayrollView';

export function PayrollController({ me }: { me: TeacherMe }) {
  const focused = useIsFocused();
  if (!focused) return null;
  return <>{me.branches.map(b => <BranchStatement key={b.id} id={b.id} name={b.name} me={me} />)}</>;
}

function BranchStatement({ id, name, me }: { id: number; name: string; me: TeacherMe }) {
  const [visible, setVisible] = useState(false);
  const query = useQuery({ queryKey: ['my-payroll', me.institute.id, me.teacher.id, id],
    queryFn: () => fetchMyPayroll(id), enabled: visible, retry: false, gcTime: 0 });
  return <PayrollView name={name} visible={visible} loading={query.isFetching} error={query.isError}
    data={query.data} toggle={() => setVisible(!visible)} retry={() => void query.refetch()} />;
}
