'use client';

import { useState } from 'react';
import { formatPeriod, shiftDate } from '@/lib/format';
import { DownloadLink, inputClass, SubmitButton } from './ui';

type Period = { from: string; to: string };

/** Pilihan periode siap pakai: [label, dari, sampai]. `today` dikirim server supaya sama dengan browser. */
const presetsFor = (today: string): [string, string, string][] => [
    ['Hari ini', today, today],
    ['7 hari', shiftDate(today, { days: -6 }), today],
    ['Bulan ini', shiftDate(today, { firstOfMonth: true }), today],
    ['Bulan lalu', shiftDate(today, { months: -1, firstOfMonth: true }), shiftDate(today, { firstOfMonth: true, days: -1 })],
];

const pill = (active: boolean) => `min-h-11 rounded-full px-4 text-sm font-bold ${active ? 'bg-plum text-white' : 'bg-brand-tint text-plum'}`;

export function PeriodPicker({ from, to, today, onChange, applyLabel = 'Tampilkan', pending = false }: Period & { today: string; onChange: (period: Period) => void; applyLabel?: string; pending?: boolean }) {
    const presets = presetsFor(today);
    // Di awal bulan beberapa pilihan bisa sama tanggalnya; tandai satu saja.
    const active = presets.findLastIndex(([, start, end]) => start === from && end === to);
    const [custom, setCustom] = useState(active === -1);
    const [draft, setDraft] = useState({ from, to });

    const choose = (period: Period) => {
        setCustom(false);
        setDraft(period);
        onChange(period);
    };

    return (
        <div>
            <div role="group" aria-label="Periode" className="flex flex-wrap gap-2">
                {presets.map(([label, start, end], index) => (
                    <button key={label} type="button" aria-pressed={!custom && active === index} onClick={() => choose({ from: start, to: end })} className={pill(!custom && active === index)}>{label}</button>
                ))}
                <button type="button" aria-pressed={custom} aria-expanded={custom} onClick={() => setCustom(true)} className={pill(custom)}>Pilih tanggal</button>
            </div>
            {custom && (
                <form onSubmit={(event) => { event.preventDefault(); onChange(draft); }} className="card-in mt-3 grid max-w-xl grid-cols-2 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <label className="min-w-0 text-sm font-bold">Dari<input type="date" required max={draft.to} className={`${inputClass} mt-1 !px-3`} value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} /></label>
                    <label className="min-w-0 text-sm font-bold">Sampai<input type="date" required min={draft.from} className={`${inputClass} mt-1 !px-3`} value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} /></label>
                    <SubmitButton pending={pending} className="col-span-2 sm:col-span-1">{applyLabel}</SubmitButton>
                </form>
            )}
        </div>
    );
}

export const ReportLinks = ({ type, from, to }: Period & { type: 'all' | 'sales' | 'expenses' }) => (
    <div className="flex gap-2">
        <DownloadLink href={`/owner/reports/${type}/xlsx?from=${from}&to=${to}`}>Unduh Excel</DownloadLink>
        <DownloadLink href={`/owner/reports/${type}/pdf?from=${from}&to=${to}`}>Unduh PDF</DownloadLink>
    </div>
);

/** Panel unduhan untuk halaman yang daftarnya tidak punya filter tanggal. */
export function ReportPanel({ type, today }: { type: 'sales' | 'expenses'; today: string }) {
    const [, from, to] = presetsFor(today)[2];
    const [period, setPeriod] = useState({ from, to });

    return (
        <details className="mb-5">
            <summary className="flex min-h-11 w-fit items-center text-sm font-bold text-brand underline underline-offset-4">Unduh laporan (Excel atau PDF)</summary>
            <div className="mt-2 space-y-4 rounded-2xl border border-line p-4">
                <PeriodPicker {...period} today={today} onChange={setPeriod} applyLabel="Pakai tanggal ini" />
                <p className="text-sm text-plum-soft" aria-live="polite">{formatPeriod(period.from, period.to)}</p>
                <ReportLinks type={type} {...period} />
            </div>
        </details>
    );
}
