'use client';

import { saveSettings } from '@/app/actions';
import { useForm } from '@/components/owner/form';
import { Field, FormFooter, inputClass } from '@/components/owner/ui';
import { formatWaDisplay, type Settings } from '@/lib/whatsapp';

type Input = { key: keyof Settings; label: string; type?: string; rows?: number; hint?: string };

const groups: { title: string; inputs: Input[] }[] = [
    { title: 'WhatsApp', inputs: [
        { key: 'whatsappNumber', label: 'Nomor WhatsApp toko', type: 'tel', hint: 'Semua pesanan pelanggan masuk ke nomor ini. Boleh ditulis 0858 atau +62.' },
        { key: 'whatsappMessage', label: 'Kalimat pembuka chat', rows: 2, hint: 'Kalau kosong: "Halo [nama toko], saya mau pesan:"' },
    ] },
    { title: 'Toko', inputs: [
        { key: 'businessName', label: 'Nama toko', type: 'text' },
        { key: 'address', label: 'Alamat outlet', rows: 2, hint: 'Tampil di keranjang dan bawah halaman, sekaligus jadi link Google Maps.' },
        { key: 'operatingHours', label: 'Jam buka', rows: 1 },
        { key: 'serviceArea', label: 'Area layanan', rows: 1 },
        { key: 'fulfillmentInfo', label: 'Info take away dan makan di tempat', rows: 3 },
    ] },
];

export function SettingsForm({ settings }: { settings: Settings }) {
    const initial = Object.fromEntries(groups.flatMap((group) => group.inputs).map(({ key }) => [key, settings[key] ?? ''])) as Record<keyof Settings, string>;
    const { data, set, errors, pending, dirty, submit } = useForm({ ...initial, whatsappNumber: formatWaDisplay(settings.whatsappNumber) }, saveSettings);

    return (
        <form onSubmit={submit}>
            <div className="space-y-10">
                {groups.map(({ title, inputs }) => (
                    <section key={title} className="space-y-5">
                        <h2 className="text-xl font-extrabold">{title}</h2>
                        {inputs.map(({ key, label, type, rows, hint }) => (
                            <Field key={key} label={label} optional={Boolean(rows)} hint={hint} error={errors[key]}>
                                {rows
                                    ? <textarea rows={rows} className={inputClass} value={data[key]} onChange={(event) => set(key, event.target.value)} />
                                    : <input type={type} required className={inputClass} value={data[key]} onChange={(event) => set(key, event.target.value)} />}
                            </Field>
                        ))}
                    </section>
                ))}
            </div>
            <FormFooter pending={pending} disabled={!dirty} label={dirty ? 'Simpan pengaturan' : 'Sudah tersimpan'} />
        </form>
    );
}
