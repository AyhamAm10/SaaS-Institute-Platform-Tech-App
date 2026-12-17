import { get } from './client';
export type TeacherLedger = {
  statements: { currency: 'USD' | 'SYP'; due: number; advance: number;
    months: { month: string; earned: number; due: number }[] }[];
  entries: { id: number; day: string; kind: string; reversed: boolean;
    details: { amount?: number; currency?: string } }[];
};
export async function fetchMyPayroll(branchId: number) {
  const data = await get<TeacherLedger | null>('/accounting/mine', undefined, { branchId });
  return data || null;
}
