'use client';
import { formatMoney, priceIn, type Currency, type Order, type Paged, type Product, type StoreSettings } from '@ifyfit/shared';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminHeader } from '@/components/features/admin-header';
import { OrderForm } from '@/components/features/order-form';
import { ListSkeleton } from '@/components/ui/feedback';
import { Input } from '@/components/ui/field';
import { api } from '@/lib/api';
import { lineFrom, type CartLine } from '@/lib/cart';
import { useApi } from '@/lib/use-api';

export default function PlaceOrderPage() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [currency, setCurrency] = useState<Currency>('GBP');
  const [lines, setLines] = useState<CartLine[]>([]);
  const { data: settings } = useApi<StoreSettings>('/settings');
  const { data: products } = useApi<Paged<Product>>(`/products?${new URLSearchParams({ inStock: '1', limit: '8', ...(q && { q }) })}`);

  const add = (product: Product, variantId: string) =>
    setLines((current) =>
      current.some((l) => l.variantId === variantId)
        ? current.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(l.quantity + 1, l.stock, 20) } : l))
        : [...current, lineFrom(product, variantId)],
    );

  if (!settings) return <ListSkeleton />;
  return (
    <>
      <AdminHeader title="Place an order">
        <select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="h-10 rounded-md border border-line bg-surface px-3 text-sm">
          <option value="GBP">UK & worldwide (£)</option>
          <option value="NGN">Nigeria (₦)</option>
        </select>
      </AdminHeader>
      <div className="grid gap-8 xl:grid-cols-2">
        <section className="space-y-4">
          <Input label="Find a product" value={q} onChange={(e) => setQ(e.target.value)} />
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {products?.items.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                <span>{p.name} <span className="text-muted">{formatMoney(priceIn(p.price, currency), currency)}</span></span>
                <span className="flex flex-wrap gap-1">
                  {p.variants.filter((v) => v.stock > 0).map((v) => <button key={v.id} type="button" onClick={() => add(p, v.id)} className="rounded-md border border-line px-2.5 py-1 hover:border-fg">+ {v.size} {v.colour}</button>)}
                </span>
              </li>
            ))}
            {products?.items.length === 0 && <li className="p-4 text-sm text-muted">Nothing in stock matches.</li>}
          </ul>
          <h2 className="text-2xl">Items</h2>
          {lines.length === 0 ? <p className="text-sm text-muted">Add items from the list above.</p> : (
            <ul className="space-y-2">
              {lines.map((l) => (
                <li key={l.variantId} className="flex items-center gap-3 text-sm">
                  <span className="flex-1">{l.name}, {l.size}, {l.colour}</span>
                  <input type="number" aria-label={`Quantity of ${l.name}`} min={1} max={Math.min(l.stock, 20)} value={l.quantity} onChange={(e) => setLines(lines.map((x) => (x === l ? { ...x, quantity: Math.max(1, Math.min(Number(e.target.value) || 1, l.stock, 20)) } : x)))} className="h-9 w-16 rounded-md border border-line bg-surface px-2" />
                  <button type="button" aria-label={`Remove ${l.name}`} onClick={() => setLines(lines.filter((x) => x !== l))}><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <OrderForm lines={lines} settings={settings} currency={currency} anyMethod submitLabel="Create order" onSubmit={async (body) => {
          const order = await api<Order>('/admin/orders', { method: 'POST', body });
          router.push(`/admin/orders/${order.id}`);
        }} />
      </div>
    </>
  );
}
