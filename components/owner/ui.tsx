'use client';

import Link from '@/components/link';
import { cloneElement, type ReactElement, type ReactNode, useId } from 'react';

export const inputClass = 'block min-h-12 w-full rounded-xl border-field bg-white px-4 py-3 text-base text-plum placeholder:text-plum-soft focus:border-brand focus:ring-1 focus:ring-brand';
const buttonBase = 'btn inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-bold disabled:opacity-50';
const buttonPrimary = `${buttonBase} bg-brand text-white hover:bg-brand-deep`;
const buttonSecondary = `${buttonBase} bg-brand-tint text-plum hover:text-brand`;

export const ButtonLink = ({ href, secondary = false, children }: { href: string; secondary?: boolean; children: ReactNode }) => (
    <Link href={href} className={secondary ? buttonSecondary : buttonPrimary}>{children}</Link>
);

/** Link biasa (bukan navigasi Next.js) untuk unduhan file. */
export const DownloadLink = ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href} className={`${buttonSecondary} flex-1 sm:flex-none`}>{children}</a>
);

export const SubmitButton = ({ pending, disabled = false, className = '', children }: { pending: boolean; disabled?: boolean; className?: string; children: ReactNode }) => (
    <button type="submit" disabled={pending || disabled} className={`${buttonPrimary} ${className}`}>{pending ? 'Menyimpan…' : children}</button>
);

type FieldProps = { label: string; optional?: boolean; hint?: string; error?: string; className?: string; children: ReactElement<Record<string, unknown>> };

/** Label, isian, petunjuk, dan error yang saling terhubung untuk pembaca layar. */
export function Field({ label, optional = false, hint, error, className = '', children }: FieldProps) {
    const id = useId();
    const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
                {label} {optional && <span className="font-medium text-plum-soft">(boleh kosong)</span>}
            </label>
            {cloneElement(children, { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })}
            {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-plum-soft">{hint}</p>}
            {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
        </div>
    );
}

/** Pilihan pendek yang semuanya terlihat, pengganti dropdown. */
export function Choice({ legend, name, options, value, onChange, error }: { legend: string; name: string; options: Record<string, string>; value: string; onChange: (value: string) => void; error?: string }) {
    return (
        <fieldset>
            <legend className="mb-1.5 text-sm font-bold">{legend}</legend>
            <div className="flex flex-wrap gap-2">
                {Object.entries(options).map(([key, text]) => (
                    <label key={key} className={`grid min-h-11 cursor-pointer place-items-center rounded-full px-4 text-sm font-bold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-plum ${value === key ? 'bg-plum text-white' : 'bg-brand-tint text-plum'}`}>
                        <input type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} className="sr-only" />
                        {text}
                    </label>
                ))}
            </div>
            {error && <p className="mt-1 text-sm font-semibold text-red-700">{error}</p>}
        </fieldset>
    );
}

export function Switch({ checked, onChange, label, disabled = false, children }: { checked: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean; children: ReactNode }) {
    return (
        <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className="inline-flex min-h-11 items-center gap-2.5 rounded-full text-sm font-bold disabled:opacity-60">
            <span aria-hidden="true" className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-200 ${checked ? 'bg-emerald-700' : 'bg-plum-soft/50'}`}>
                <span className={`h-5 w-5 rounded-full bg-white transition-transform duration-200 ease-[var(--ease-ui)] ${checked ? 'translate-x-5' : ''}`} />
            </span>
            {children}
        </button>
    );
}

/** Tombol simpan selalu terlihat: di HP menempel di atas menu bawah. */
export function FormFooter({ cancelHref, pending, disabled, label, children }: { cancelHref?: string; pending: boolean; disabled?: boolean; label: string; children?: ReactNode }) {
    return (
        <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 mt-8 border-t border-line bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:bottom-0">
            {children}
            <div className="flex items-center gap-3">
                {cancelHref && <ButtonLink href={cancelHref} secondary>Batal</ButtonLink>}
                <SubmitButton pending={pending} disabled={disabled} className="flex-1 sm:ml-auto sm:flex-none sm:px-8">{label}</SubmitButton>
            </div>
        </div>
    );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
    return (
        <div className="py-12 text-center">
            <p className="text-lg font-bold">{title}</p>
            {children && <p className="mt-1 text-plum-soft">{children}</p>}
        </div>
    );
}

/** Kerangka isi halaman owner: satu judul, link kembali, dan tombol di sampingnya. */
export function OwnerPage({ title, back, actions, narrow = false, children }: { title: string; back?: { href: string; label: string }; actions?: ReactNode; narrow?: boolean; children: ReactNode }) {
    return (
        <main className={`mx-auto px-4 pb-10 pt-5 sm:px-6 sm:pt-8 ${narrow ? 'max-w-2xl' : 'max-w-6xl'}`}>
            {back && (
                <Link href={back.href} className="-mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-plum-soft hover:text-brand"><span aria-hidden="true">←</span> {back.label}</Link>
            )}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
                {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
            </div>
            {children}
        </main>
    );
}

export function Pagination({ path, page, pages }: { path: string; page: number; pages: number }) {
    if (pages <= 1) return null;
    const link = 'inline-flex min-h-11 items-center rounded-full px-4 text-sm font-bold';

    return (
        <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-3">
            {page > 1 ? <Link href={`${path}?page=${page - 1}`} className={`${link} bg-brand-tint`}>Lebih baru</Link> : <span className="w-24" />}
            <span className="text-sm text-plum-soft">Halaman {page} dari {pages}</span>
            {page < pages ? <Link href={`${path}?page=${page + 1}`} className={`${link} bg-brand-tint`}>Lebih lama</Link> : <span className="w-24" />}
        </nav>
    );
}
