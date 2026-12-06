'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { PeriodPicker } from '@/components/owner/period';

export function SummaryPeriod(props: { from: string; to: string; today: string }) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();

    return (
        <div aria-busy={pending} className={pending ? 'opacity-60' : ''}>
            <PeriodPicker {...props} pending={pending} onChange={({ from, to }) => startTransition(() => router.replace(`/owner?from=${from}&to=${to}`, { scroll: false }))} />
        </div>
    );
}
