import type { Metadata } from 'next';
import { deleteExpense } from '@/app/actions';
import { DeleteButton } from '@/components/owner/delete-button';
import { ReportPanel } from '@/components/owner/period';
import { ButtonLink, Empty, OwnerPage, Pagination } from '@/components/owner/ui';
import { getDb } from '@/db';
import { formatDate, rupiah, toDateInput } from '@/lib/format';
import { toPage } from '@/lib/params';
import { requireOwner } from '@/lib/session';
import { listExpenses } from '@/lib/store';

export const metadata: Metadata = { title: 'Pengeluaran' };

export default async function ExpensesPage({ searchParams }: PageProps<'/owner/expenses'>) {
    await requireOwner();
    const page = toPage((await searchParams).page);
    const { expenses, pages } = await listExpenses(await getDb(), page);

    return (
        <OwnerPage title="Pengeluaran" actions={<ButtonLink href="/owner/expenses/new">Catat pengeluaran</ButtonLink>}>
            {expenses.length === 0 ? (
                <Empty title="Belum ada pengeluaran">Catat belanja bahan, kemasan, atau gas supaya labanya terhitung.</Empty>
            ) : (
                <>
                    <ReportPanel type="expenses" today={toDateInput()} />
                    <ul className="divide-y divide-line border-y border-line">
                        {expenses.map((expense) => (
                            <li key={expense.id} className="flex items-start justify-between gap-4 py-3">
                                <div className="min-w-0 pt-1">
                                    <p className="break-words font-bold">{expense.description}</p>
                                    <p className="mt-0.5 text-sm text-plum-soft">{formatDate(expense.spentAt)} · {expense.categoryName}</p>
                                    {expense.notes && <p className="mt-0.5 break-words text-sm text-plum-soft">{expense.notes}</p>}
                                    {expense.receiptFileId && <a href={`/files/${expense.receiptFileId}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4">Lihat nota</a>}
                                </div>
                                <div className="shrink-0 pt-1 text-right">
                                    <p className="whitespace-nowrap font-extrabold tabular-nums">{rupiah(expense.amount)}</p>
                                    <DeleteButton action={deleteExpense.bind(null, expense.id)} question={`Hapus pengeluaran "${expense.description}" ${rupiah(expense.amount)}?`} label={`Hapus ${expense.description}`} className="-mr-3 px-3 text-sm font-semibold text-plum-soft hover:text-red-700" />
                                </div>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            <Pagination path="/owner/expenses" page={page} pages={pages} />
        </OwnerPage>
    );
}
