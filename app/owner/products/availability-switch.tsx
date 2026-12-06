'use client';

import { setAvailability } from '@/app/actions';
import { useAction } from '@/components/owner/form';
import { Switch } from '@/components/owner/ui';

export function AvailabilitySwitch({ id, name, available }: { id: number; name: string; available: boolean }) {
    const { pending, run } = useAction();

    return (
        <Switch checked={available} disabled={pending} onChange={(value) => run(() => setAvailability(id, value))} label={`${name} tersedia`}>
            <span className="w-16 text-left">{available ? 'Tersedia' : 'Habis'}</span>
        </Switch>
    );
}
