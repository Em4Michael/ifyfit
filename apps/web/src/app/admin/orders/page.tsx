'use client';
import { ORDER_STATUSES, PAYMENT_LABELS, formatMoney, statusLabel, type Order, type Paged } from '@ifyfit/shared';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AdminHeader } from '@/components/features/admin-header';
import { StatusBadge } from '@/components/features/order-summary';
import { Button, ButtonLink } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { useApi } from '@/lib/use-api';
import { formatDate } from '@/lib/utils';

export default function OrdersPage() {
  const [filters, setFilters] = useState({ status: '', q: '', page: 1 });
  const query = new URLSearchParams(Object.entries(filters).filter(([, v]) => v).map(([k, v]) => [k, String(v)]));
  const { data, error, reload } = useApi<Paged<Order>>(`/admin/orders?${query}`);
  const search = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFilters({ ...filters, q: String(new FormData(e.currentTarget).get('q')), page: 1 });
  };

  return (
    <>
      <AdminHeader title="Orders"><ButtonLink href="/admin/orders/new">Place order</ButtonLink></AdminHeader>
      <div className="mb-4 flex flex-wrap gap-3">
        <form onSubmit={search} className="flex gap-2">
          <input name="q" placeholder="Number, name or phone" aria-label="Search orders" className="h-10 rounded-md border border-line bg-surface px-3 text-sm" />
          <Button type="submit" variant="secondary" size="sm" className="h-10">Search</Button>
        </form>
        <select aria-label="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })} className="h-10 rounded-md border border-line bg-surface px-3 text-sm">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
      </div>
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : data.items.length === 0 ? <EmptyState title="No orders found" /> : (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {data.items.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="grid grid-cols-2 items-center gap-2 p-4 text-sm hover:bg-fg/5 md:grid-cols-[1fr_1.4fr_1.4fr_1fr_auto]">
                  <span><strong className="block">{o.number}</strong><span className="text-muted">{formatDate(o.createdAt)}{o.channel === 'admin' && ', by shop'}</span></span>
                  <span>{o.customer.name}<span className="block text-muted">{o.customer.phone}</span></span>
                  <span>{PAYMENT_LABELS[o.paymentMethod].title}<span className={o.paymentStatus === 'reported' ? 'block font-semibold text-gold-text' : 'block text-muted'}>{o.paymentStatus === 'reported' ? 'Says paid: check account' : o.paymentStatus}</span></span>
                  <span className="font-semibold">{formatMoney(o.total, o.currency)}</span>
                  <StatusBadge order={o} />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-end gap-3 text-sm">
            <Button variant="secondary" size="sm" disabled={data.page <= 1} onClick={() => setFilters({ ...filters, page: data.page - 1 })}>Previous</Button>
            Page {data.page} of {data.pages}
            <Button variant="secondary" size="sm" disabled={data.page >= data.pages} onClick={() => setFilters({ ...filters, page: data.page + 1 })}>Next</Button>
          </div>
        </>
      )}
    </>
  );
}
