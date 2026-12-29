'use client';
import { formatMoney, statusLabel, type Analytics, type Currency } from '@ifyfit/shared';
import { TrendingDown, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { AdminHeader } from '@/components/features/admin-header';
import { BarList, RevenueChart } from '@/components/features/charts';
import { ErrorState, Skeleton } from '@/components/ui/feedback';
import { useApi } from '@/lib/use-api';
import { cn } from '@/lib/utils';

function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return <span className="text-muted">No earlier data</span>;
  const change = Math.round(((now - before) / before) * 100);
  const Icon = change >= 0 ? TrendingUp : TrendingDown;
  return <span className={cn('flex items-center gap-1', change >= 0 ? 'text-success' : 'text-danger')}><Icon className="size-3.5" aria-hidden />{change >= 0 ? '+' : ''}{change}% on the period before</span>;
}

const Tile = ({ label, value, note }: { label: string; value: string; note: ReactNode }) => (
  <div className="rounded-lg border border-line bg-surface p-5">
    <p className="text-sm text-muted">{label}</p>
    <p className="mt-1 text-3xl font-semibold">{value}</p>
    <div className="mt-2 text-xs">{note}</div>
  </div>
);
const Panel = ({ title, className, children }: { title: string; className?: string; children: ReactNode }) => (
  <section className={cn('rounded-lg border border-line bg-surface p-5', className)}>
    <h2 className="mb-4 text-2xl">{title}</h2>
    {children}
  </section>
);

export default function DashboardPage() {
  const [days, setDays] = useState(30);
  const [currency, setCurrency] = useState<Currency>('GBP');
  const { data, error, loading, reload } = useApi<Analytics>(`/admin/analytics?days=${days}&currency=${currency}`);

  return (
    <>
      <AdminHeader title="Dashboard">
        <select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="h-9 rounded-md border border-line bg-surface px-2 text-sm">
          <option value="GBP">Sales in £</option>
          <option value="NGN">Sales in ₦</option>
        </select>
        {[7, 30, 90].map((d) => (
          <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)} className={cn('rounded-full border px-4 py-1.5 text-sm', days === d ? 'border-fg bg-fg text-bg' : 'border-line')}>{d} days</button>
        ))}
      </AdminHeader>
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? (
        <div className="grid gap-4 sm:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}<Skeleton className="h-80 sm:col-span-4" /></div>
      ) : (
        <div className={cn('space-y-4 transition-opacity', loading && 'opacity-60')}>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Tile label="Revenue received" value={formatMoney(data.revenue, data.currency)} note={<Delta now={data.revenue} before={data.previousRevenue} />} />
            <Tile label="Orders placed" value={String(data.orders)} note={<Delta now={data.orders} before={data.previousOrders} />} />
            <Tile label="Average paid order" value={formatMoney(data.averageOrder, data.currency)} note={<Link href="/admin/orders" className="underline">{data.awaitingAction} waiting for confirmation</Link>} />
            <Tile label="Visits to orders" value={data.conversionRate === null ? 'No visits yet' : `${(data.conversionRate * 100).toFixed(1)}%`} note={<span className="text-muted">{data.visits} {data.visits === 1 ? 'visit' : 'visits'}, {data.messages} {data.messages === 1 ? 'message' : 'messages'}</span>} />
          </div>
          <Panel title="Revenue by day"><RevenueChart series={data.series} currency={data.currency} /></Panel>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            <Panel title="Best sellers"><BarList empty="No paid orders in this period." rows={data.topProducts.map((p) => ({ label: `${p.name} (${p.quantity} sold)`, value: p.revenue, display: formatMoney(p.revenue, data.currency) }))} /></Panel>
            <Panel title="Orders by status"><BarList empty="No orders in this period." rows={data.byStatus.map((s) => ({ label: statusLabel(s.status), value: s.count, display: String(s.count) }))} /></Panel>
            <Panel title="Low stock">
              {data.lowStock.length === 0 ? <p className="py-6 text-sm text-muted">Everything is well stocked.</p> : (
                <ul className="divide-y divide-line text-sm">
                  {data.lowStock.map((p) => <li key={`${p.id}-${p.size}-${p.colour}`} className="flex justify-between gap-3 py-2"><Link href={`/admin/products/${p.id}`} className="hover:underline">{p.name}, {p.size}, {p.colour}</Link><span className={p.stock === 0 ? 'text-danger' : ''}>{p.stock === 0 ? 'Out' : `${p.stock} left`}</span></li>)}
                </ul>
              )}
            </Panel>
            <Panel title="Most viewed items"><BarList empty="No product views yet." rows={data.mostViewed.map((p) => ({ label: p.name, value: p.views, display: String(p.views) }))} /></Panel>
            <Panel title="Clicks to eBay and social"><BarList empty="No clicks yet." rows={data.linkClicks.map((c) => ({ label: c.name, value: c.clicks, display: String(c.clicks) }))} /></Panel>
            <Panel title="Most visited pages"><BarList empty="No visits yet." rows={data.topPages.map((p) => ({ label: p.path, value: p.views, display: String(p.views) }))} /></Panel>
          </div>
          <p className="text-xs text-muted">Most viewed items counts all time. Other figures cover the selected period, in UTC. Revenue and best sellers cover one currency at a time.</p>
        </div>
      )}
    </>
  );
}
