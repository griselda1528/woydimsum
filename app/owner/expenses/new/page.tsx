import { asc } from 'drizzle-orm';
import type { Metadata } from 'next';
import { OwnerPage } from '@/components/owner/ui';
import { getDb } from '@/db';
import { expenseCategories } from '@/db/schema';
import { toDateInput } from '@/lib/format';
import { requireOwner } from '@/lib/session';
import { ExpenseForm } from './expense-form';

export const metadata: Metadata = { title: 'Catat pengeluaran' };

export default async function NewExpensePage() {
    await requireOwner();
    const categories = await (await getDb()).select().from(expenseCategories).orderBy(asc(expenseCategories.id));

    return (
        <OwnerPage title="Catat pengeluaran" back={{ href: '/owner/expenses', label: 'Pengeluaran' }} narrow>
            <ExpenseForm categories={categories} today={toDateInput()} />
        </OwnerPage>
    );
}
