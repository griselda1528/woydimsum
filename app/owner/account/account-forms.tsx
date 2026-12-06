'use client';

import { changePassword, saveProfile } from '@/app/actions';
import { useForm } from '@/components/owner/form';
import { Field, inputClass, SubmitButton } from '@/components/owner/ui';

export function ProfileForm(initial: { name: string; email: string }) {
    const { data, set, errors, pending, submit } = useForm({ name: initial.name, email: initial.email }, saveProfile);

    return (
        <form onSubmit={submit} className="space-y-5">
            <h2 className="text-xl font-extrabold">Nama dan email</h2>
            <Field label="Nama" error={errors.name}>
                <input type="text" required autoComplete="name" className={inputClass} value={data.name} onChange={(event) => set('name', event.target.value)} />
            </Field>
            <Field label="Email" hint="Dipakai untuk masuk." error={errors.email}>
                <input type="email" required autoComplete="username" className={inputClass} value={data.email} onChange={(event) => set('email', event.target.value)} />
            </Field>
            <SubmitButton pending={pending}>Simpan</SubmitButton>
        </form>
    );
}

export function PasswordForm({ email }: { email: string }) {
    const { data, set, errors, pending, submit } = useForm({ currentPassword: '', password: '', passwordConfirmation: '' }, changePassword, (reset) => reset());

    return (
        <form onSubmit={submit} className="space-y-5">
            <h2 className="text-xl font-extrabold">Ganti password</h2>
            {/* Membantu pengelola password menyimpan ke akun yang benar. */}
            <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
            <Field label="Password sekarang" error={errors.currentPassword}>
                <input type="password" required autoComplete="current-password" className={inputClass} value={data.currentPassword} onChange={(event) => set('currentPassword', event.target.value)} />
            </Field>
            <Field label="Password baru" hint="Minimal 8 karakter. Perangkat lain akan keluar otomatis." error={errors.password}>
                <input type="password" required minLength={8} autoComplete="new-password" className={inputClass} value={data.password} onChange={(event) => set('password', event.target.value)} />
            </Field>
            <Field label="Ulangi password baru" error={errors.passwordConfirmation}>
                <input type="password" required autoComplete="new-password" className={inputClass} value={data.passwordConfirmation} onChange={(event) => set('passwordConfirmation', event.target.value)} />
            </Field>
            <SubmitButton pending={pending}>Ganti password</SubmitButton>
        </form>
    );
}
