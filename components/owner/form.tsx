'use client';

import { useRouter } from 'next/navigation';
import { createContext, type FormEvent, type ReactNode, useContext, useEffect, useState, useTransition } from 'react';
import type { Result } from '@/app/actions';
import type { Errors } from '@/lib/validation';

type Notice = { text: string; failed: boolean; id: number };
const NoticeContext = createContext<(text: string, failed?: boolean) => void>(() => {});

/** Pesan singkat di bar atas; tetap terlihat walau pindah halaman. */
export function NoticeProvider({ children }: { children: ReactNode }) {
    const [notice, setNotice] = useState<Notice | null>(null);

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(null), 5000);
        return () => clearTimeout(timer);
    }, [notice]);

    return (
        <NoticeContext value={(text, failed = false) => setNotice({ text, failed, id: Date.now() })}>
            {children}
            {notice && (
                <div className="pointer-events-none fixed inset-x-0 top-2 z-50 flex justify-center px-3">
                    <div
                        key={notice.id}
                        role={notice.failed ? 'alert' : 'status'}
                        className={`card-in pointer-events-auto flex min-h-12 max-w-md items-center gap-3 rounded-full border px-5 py-2 text-sm font-bold shadow-lg ${notice.failed ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}
                    >
                        <span className="flex-1">{notice.text}</span>
                        <button type="button" onClick={() => setNotice(null)} aria-label="Tutup pesan" className="-my-2 -mr-3 grid h-11 w-11 shrink-0 place-items-center">✕</button>
                    </div>
                </div>
            )}
        </NoticeContext>
    );
}

/** Jalankan aksi server, tampilkan pesannya, dan pindah halaman kalau diminta. */
export function useAction() {
    const router = useRouter();
    const notify = useContext(NoticeContext);
    const [pending, startTransition] = useTransition();

    const run = (work: () => Promise<Result>, onResult?: (result: Result) => void) =>
        startTransition(async () => {
            let result: Result | undefined;
            try {
                result = await work();
            } catch (error) {
                // redirect() dari server (misalnya sesi habis) lewat sebagai error khusus Next.js.
                if (String((error as { digest?: string }).digest).startsWith('NEXT_')) throw error;
                notify('Gagal menyimpan. Cek koneksi lalu coba lagi.', true);
                return;
            }
            if (!result) return;
            const text = result.problem ?? result.message;
            if (text) notify(text, Boolean(result.problem));
            startTransition(() => {
                onResult?.(result);
                if (result.redirectTo) router.push(result.redirectTo);
            });
        });

    return { pending, run };
}

/** State form kecil: isi, error per isian, dan status menyimpan. */
export function useForm<T extends Record<string, unknown>>(initial: T, save: (data: T) => Promise<Result>, onSuccess?: (reset: () => void) => void) {
    const { pending, run } = useAction();
    const [saved, setSaved] = useState(initial);
    const [data, setData] = useState(initial);
    const [errors, setErrors] = useState<Errors>({});

    return {
        data,
        errors,
        pending,
        dirty: JSON.stringify(data) !== JSON.stringify(saved),
        set: <K extends keyof T>(key: K, value: T[K]) => {
            setData((current) => ({ ...current, [key]: value }));
            setErrors(({ [key as string]: _removed, ...rest }) => rest);
        },
        submit: (event: FormEvent) => {
            event.preventDefault();
            if (pending) return;
            run(() => save(data), (result) => {
                setErrors(result.errors ?? {});
                if (result.errors || result.problem) return;
                setSaved(data);
                onSuccess?.(() => {
                    setData(initial);
                    setSaved(initial);
                });
            });
        },
    };
}

export function toFormData(data: Record<string, unknown>) {
    const form = new FormData();
    for (const [key, value] of Object.entries(data)) {
        if (value instanceof Blob) form.set(key, value);
        else if (value !== null && value !== undefined) form.set(key, String(value));
    }
    return form;
}
