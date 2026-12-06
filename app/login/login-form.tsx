'use client';

import { login } from '@/app/actions';
import { useForm } from '@/components/owner/form';
import { Field, inputClass, SubmitButton } from '@/components/owner/ui';

export function LoginForm() {
    const { data, set, errors, pending, submit } = useForm({ email: '', password: '', remember: false }, login);

    return (
        <form onSubmit={submit} className="space-y-5">
            <Field label="Email" error={errors.email}>
                <input type="email" required autoFocus autoComplete="username" className={inputClass} value={data.email} onChange={(event) => set('email', event.target.value)} />
            </Field>
            <Field label="Password" error={errors.password}>
                <input type="password" required autoComplete="current-password" className={inputClass} value={data.password} onChange={(event) => set('password', event.target.value)} />
            </Field>
            <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" checked={data.remember} onChange={(event) => set('remember', event.target.checked)} className="h-5 w-5 rounded border-plum-soft text-brand focus:ring-brand" />
                Ingat saya di perangkat ini
            </label>
            <SubmitButton pending={pending} className="w-full">Masuk</SubmitButton>
        </form>
    );
}
