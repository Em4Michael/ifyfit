import { compareSizes } from '@ifyfit/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { Price } from '@/components/shared/price';
import { EmptyState } from '@/components/ui/feedback';
import { getPrefs } from '@/lib/prefs-server';
import { getProducts } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Prices' };

export default async function PricesPage() {
  const { t, currency } = await getPrefs();
  const { items } = await getProducts({ limit: '48', sort: 'price_asc', currency });
  return (
    <div className="container-page max-w-3xl">
      <PageHeader title={t.prices.title}>{t.prices.intro}</PageHeader>
      <div className="py-8">
        {items.length === 0 ? <EmptyState title={t.prices.empty} /> : (
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b-2 border-fg"><th className="py-2">{t.prices.product}</th><th>{t.prices.sizes}</th><th className="text-right">{t.prices.price}</th></tr></thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-b border-line">
                  <td className="py-3 pr-3"><Link href={`/shop/${p.slug}`} className="font-semibold hover:underline">{p.name}</Link></td>
                  <td className="pr-3 text-muted">{[...new Set(p.variants.map((v) => v.size))].sort(compareSizes).join(', ')}</td>
                  <td className="text-right whitespace-nowrap"><Price price={p.price} compareAt={p.compareAt} currency={currency} wasLabel={t.product.was} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
