'use client';
import { formatMoney, type Paged, type Product } from '@ifyfit/shared';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AdminHeader } from '@/components/features/admin-header';
import { ProductImage } from '@/components/shared/product-image';
import { Button, ButtonLink } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { useApi } from '@/lib/use-api';

export default function ProductsPage() {
  const [filters, setFilters] = useState({ q: '', page: 1 });
  const query = new URLSearchParams({ page: String(filters.page), limit: '24', ...(filters.q && { q: filters.q }) });
  const { data, error, reload } = useApi<Paged<Product>>(`/admin/products?${query}`);
  const search = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFilters({ q: String(new FormData(e.currentTarget).get('q')), page: 1 });
  };
  const archive = async (p: Product) => {
    if (!window.confirm(`Archive ${p.name}? It disappears from the shop. You can restore it by editing its status.`)) return;
    try {
      await api(`/admin/products/${p.id}`, { method: 'DELETE' });
      reload();
    } catch (e) {
      window.alert((e as ApiError).message);
    }
  };

  return (
    <>
      <AdminHeader title="Products"><ButtonLink href="/admin/products/new">Add product</ButtonLink></AdminHeader>
      <form onSubmit={search} className="mb-4 flex gap-2">
        <input name="q" placeholder="Search by name" aria-label="Search products" className="h-10 rounded-md border border-line bg-surface px-3 text-sm" />
        <Button type="submit" variant="secondary" size="sm" className="h-10">Search</Button>
      </form>
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : data.items.length === 0 ? (
        <EmptyState title="No products yet" action={<ButtonLink href="/admin/products/new">Add your first product</ButtonLink>} />
      ) : (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {data.items.map((p) => (
              <li key={p.id} className="flex items-center gap-4 p-3 text-sm">
                <ProductImage src={p.images[0]} alt={p.name} sizes="48px" className="h-14 w-12 shrink-0 rounded-md" />
                <Link href={`/admin/products/${p.id}`} className="min-w-0 flex-1 hover:underline">
                  <strong className="block truncate">{p.name}</strong>
                  <span className="text-muted">{p.category.name}, {p.variants.reduce((n, v) => n + v.stock, 0)} in stock</span>
                </Link>
                <span className="tabular-nums">{formatMoney(p.price.gbp, 'GBP')} / {formatMoney(p.price.ngn, 'NGN')}</span>
                <span className="hidden w-20 text-muted capitalize sm:block">{p.status}</span>
                {p.status !== 'archived' && <Button variant="ghost" size="sm" onClick={() => archive(p)}>Archive</Button>}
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
