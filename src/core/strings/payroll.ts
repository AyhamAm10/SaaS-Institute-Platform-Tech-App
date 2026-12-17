export const payroll = {
  title: 'مستحقاتي', open: 'عرض كشف الحساب', hide: 'إخفاء المبالغ', retry: 'إعادة المحاولة',
  due: 'المتبقي لي', advance: 'سلف غير مسوّاة', earned: 'صافي الأجر', empty: 'لا توجد مستحقات مسجّلة بعد.',
  off: 'المحاسبة غير مفعّلة لهذا الفرع.', history: 'آخر الحركات', reversed: 'معكوسة',
  kinds: { OLD_DUE:'راتب سابق', OLD_ADVANCE:'سلفة سابقة', SALARY:'راتب', ADVANCE:'سلفة', BONUS:'مكافأة', DEDUCT:'حسم', PAY:'دفعة',
    SETTLE:'تسوية سلفة', REVERSE:'عكس حركة' } as Record<string,string>,
};
