import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { ProductImage } from '@/components/shared/product-image';
import { EmptyState } from '@/components/ui/feedback';
import { getPrefs } from '@/lib/prefs-server';
import { getProducts } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Gallery' };

export default async function GalleryPage() {
  const { t } = await getPrefs();
  const { items } = await getProducts({ gallery: '1', limit: '48' });
  const pictures = items.flatMap((p) => (p.images.length ? p.images : ['']).map((src) => ({ src, product: p })));
  return (
    <div className="container-page">
      <PageHeader title={t.gallery.title}>{t.gallery.intro}</PageHeader>
      <div className="py-8">
        {pictures.length === 0 ? <EmptyState title={t.gallery.empty} /> : (
          <ul className="columns-2 gap-4 md:columns-3">
            {pictures.map(({ src, product }, i) => (
              <li key={`${product.id}-${i}`} className="mb-4 break-inside-avoid">
                <Link href={`/shop/${product.slug}`} className="group block">
                  <ProductImage src={src} alt={product.name} sizes="(min-width: 768px) 33vw, 50vw" className={`${i % 3 === 0 ? 'aspect-3/4' : 'aspect-square'} rounded-lg`} />
                  <span className="mt-2 block text-sm font-bold group-hover:underline">{product.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
