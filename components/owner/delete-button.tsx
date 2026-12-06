'use client';

import type { Result } from '@/app/actions';
import { useAction } from './form';

/** Tombol hapus dengan konfirmasi. `action` adalah aksi server yang sudah berisi id-nya. */
export function DeleteButton({ action, question, label, text = 'Hapus', className }: { action: () => Promise<Result>; question: string; label?: string; text?: string; className: string }) {
    const { pending, run } = useAction();

    return (
        <button type="button" aria-label={label} disabled={pending} onClick={() => window.confirm(question) && run(action)} className={`min-h-11 disabled:opacity-50 ${className}`}>
            {pending ? 'Menghapus…' : text}
        </button>
    );
}
