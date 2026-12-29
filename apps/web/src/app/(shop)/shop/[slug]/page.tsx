import { Star } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductGallery } from '@/components/features/product-gallery';
import { PurchasePanel } from '@/components/features/product-view';
import { ReviewForm } from '@/components/features/review-form';
import { ProductGrid } from '@/components/shared/product-card';
import { getPrefs } from '@/lib/prefs-server';
import { getProduct, getProducts, getReviews } from '@/lib/server-api';
import { formatDate } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: product.name, description: product.summary, openGraph: { images: product.images.slice(0, 1) } } : {};
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const { t, locale, currency } = await getPrefs();
  const [reviews, related] = await Promise.all([getReviews(product.id), getProducts({ category: product.category.slug, limit: '5', currency })]);
  const others = related.items.filter((p) => p.id !== product.id).slice(0, 4);
  // Italian text is optional per product and falls back to English.
  const text = (key: 'name' | 'summary' | 'description') => (locale === 'it' && product.italian[key]) || product[key];
  const specs = [[t.product.material, product.material], [t.product.care, product.care]].filter(([, value]) => value);

  return (
    <div className="container-page">
      <nav aria-label="Breadcrumb" className="py-5 text-sm text-muted">
        <Link href="/shop" className="hover:underline">{t.nav.shop}</Link> / <Link href={`/shop?category=${product.category.slug}`} className="hover:underline">{product.category.name}</Link>
      </nav>
      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} name={text('name')} />
        <div>
          <h1 className="text-3xl sm:text-5xl">{text('name')}</h1>
          {product.ratingCount > 0 && (
            <a href="#reviews" className="mt-2 flex items-center gap-1.5 text-sm text-muted"><Star className="size-4 fill-gold text-gold" aria-hidden />{product.ratingAverage} {t.product.outOf} ({product.ratingCount})</a>
          )}
          <p className="mt-4 mb-6 text-lg text-muted">{text('summary')}</p>
          <PurchasePanel product={product} />
          <div className="mt-10 border-t border-line pt-6">
            <h2 className="mb-3 text-2xl">{t.product.details}</h2>
            <p className="leading-relaxed whitespace-pre-line text-muted">{text('description')}</p>
            {specs.length > 0 && (
              <dl className="mt-6 divide-y divide-line border-y border-line text-sm">
                {specs.map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{label}</dt><dd className="text-right">{value}</dd></div>)}
              </dl>
            )}
          </div>
        </div>
      </div>
      <section id="reviews" className="mt-20 max-w-2xl space-y-6">
        <h2 className="text-3xl">{t.reviews.title}</h2>
        {reviews.length === 0 && <p className="text-sm text-muted">{t.reviews.none}</p>}
        <ul className="divide-y divide-line">
          {reviews.map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex gap-0.5" aria-label={`${r.rating} ${t.product.outOf}`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={i < r.rating ? 'size-4 fill-gold text-gold' : 'size-4 text-line'} aria-hidden />)}</div>
              <p className="mt-2">{r.body}</p>
              <p className="mt-1 text-xs text-muted">{r.name}, {t.reviews.verified}, {formatDate(r.createdAt)}</p>
            </li>
          ))}
        </ul>
        <ReviewForm productId={product.id} />
      </section>
      {others.length > 0 && <section className="mt-20"><h2 className="mb-6 text-3xl">{t.product.related}</h2><ProductGrid products={others} /></section>}
    </div>
  );
}
