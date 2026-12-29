import { priceIn, type Product } from '@ifyfit/shared';
import { Star } from 'lucide-react';
import Link from 'next/link';
import { swatch } from '@/lib/colours';
import { getPrefs } from '@/lib/prefs-server';
import { Price } from './price';
import { ProductImage } from './product-image';

export async function ProductCard({ product }: { product: Product }) {
  const { t, currency, locale } = await getPrefs();
  const name = (locale === 'it' && product.italian.name) || product.name;
  const soldOut = product.variants.every((v) => v.stock === 0);
  const badge = soldOut ? t.product.soldOut : priceIn(product.compareAt, currency) ? t.product.sale : null;
  const colours = [...new Set(product.variants.map((v) => v.colour))];
  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-lg">
        <ProductImage src={product.images[0]} alt={name} className="aspect-4/5 transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
        {badge && <span className="absolute top-3 left-3 rounded-sm bg-fg px-2 py-1 text-xs font-bold text-bg">{badge}</span>}
      </div>
      <div className="pt-3">
        <h3 className="text-base leading-snug group-hover:underline">{name}</h3>
        <div className="mt-1 flex items-center justify-between gap-2 text-sm">
          <Price price={product.price} compareAt={product.compareAt} currency={currency} wasLabel={t.product.was} />
          {product.ratingCount > 0 && <span className="flex items-center gap-1 text-muted"><Star className="size-3.5 fill-gold text-gold" aria-hidden />{product.ratingAverage}</span>}
        </div>
        <ul className="mt-2 flex gap-1.5">
          {colours.slice(0, 6).map((c) => (
            <li key={c} title={c} className="size-3.5 rounded-full border border-fg/25" style={{ background: swatch(c) ?? 'linear-gradient(135deg, var(--tint), var(--muted))' }}><span className="sr-only">{c}</span></li>
          ))}
        </ul>
      </div>
    </Link>
  );
}

export const ProductGrid = ({ products }: { products: Product[] }) => (
  <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
    {products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
  </ul>
);
