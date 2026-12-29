import type { Metadata } from 'next';
import { CatalogFilters } from '@/components/features/catalog-filters';
import { PageHeader } from '@/components/shared/page-header';
import { ProductGrid } from '@/components/shared/product-card';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { getPrefs } from '@/lib/prefs-server';
import { getCategories, getOptions, getProducts } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Shop' };
const KEYS = ['q', 'category', 'size', 'colour', 'min', 'max', 'inStock', 'sale', 'sort', 'page'];

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const { t, currency } = await getPrefs();
  const query: Record<string, string> = {};
  for (const key of KEYS) {
    const value = raw[key];
    if (typeof value !== 'string' || !value) continue;
    // Ignore hand-edited numbers the API would reject.
    if (['min', 'max', 'page'].includes(key) && !(Number(value) >= (key === 'page' ? 1 : 0))) continue;
    query[key] = value;
  }
  const [products, categories, options] = await Promise.all([getProducts({ ...query, currency }), getCategories(), getOptions()]);
  const pageHref = (page: number) => `/shop?${new URLSearchParams({ ...query, page: String(page) })}`;
  const title = categories.find((c) => c.slug === query.category)?.name ?? (query.sale ? t.shop.offersTitle : t.shop.title);

  return (
    <div className="container-page">
      <PageHeader eyebrow={`${products.total} ${products.total === 1 ? t.shop.one : t.shop.many}`} title={title} />
      <CatalogFilters categories={categories} {...options} />
      {products.items.length ? <ProductGrid products={products.items} /> : (
        <EmptyState title={t.shop.none} action={<ButtonLink href="/shop" variant="secondary">{t.shop.clear}</ButtonLink>}>{t.shop.noneHint}</EmptyState>
      )}
      {products.pages > 1 && (
        <nav aria-label={t.common.page} className="mt-12 flex items-center justify-center gap-4 text-sm">
          {products.page > 1 && <ButtonLink href={pageHref(products.page - 1)} variant="secondary" size="sm">{t.common.previous}</ButtonLink>}
          <span>{t.common.page} {products.page} / {products.pages}</span>
          {products.page < products.pages && <ButtonLink href={pageHref(products.page + 1)} variant="secondary" size="sm">{t.common.next}</ButtonLink>}
        </nav>
      )}
    </div>
  );
}
