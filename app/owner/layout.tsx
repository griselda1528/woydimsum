import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { NoticeProvider } from '@/components/owner/form';
import { OwnerNav } from '@/components/owner/nav';
import { requireOwner } from '@/lib/session';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function OwnerLayout({ children }: { children: ReactNode }) {
    const user = await requireOwner();

    return (
        <div className="shop min-h-screen pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
            <NoticeProvider>
                <OwnerNav userName={user.name} />
                {children}
            </NoticeProvider>
        </div>
    );
}
