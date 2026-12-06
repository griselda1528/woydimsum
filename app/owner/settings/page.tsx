import type { Metadata } from 'next';
import { OwnerPage } from '@/components/owner/ui';
import { getSettings } from '@/lib/business';
import { requireOwner } from '@/lib/session';
import { SettingsForm } from './settings-form';

export const metadata: Metadata = { title: 'Pengaturan toko' };

export default async function SettingsPage() {
    await requireOwner();
    return <OwnerPage title="Pengaturan toko" narrow><SettingsForm settings={await getSettings()} /></OwnerPage>;
}
