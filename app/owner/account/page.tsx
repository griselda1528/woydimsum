import type { Metadata } from 'next';
import { OwnerPage } from '@/components/owner/ui';
import { requireOwner } from '@/lib/session';
import { PasswordForm, ProfileForm } from './account-forms';

export const metadata: Metadata = { title: 'Akun saya' };

export default async function AccountPage() {
    const user = await requireOwner();

    return (
        <OwnerPage title="Akun saya" narrow>
            <div className="space-y-12">
                <ProfileForm name={user.name} email={user.email} />
                <PasswordForm email={user.email} />
            </div>
        </OwnerPage>
    );
}
