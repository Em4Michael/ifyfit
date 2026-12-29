'use client';
import { compareSizes, priceIn, type Product } from '@ifyfit/shared';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Price } from '@/components/shared/price';
import { Button, buttonStyles } from '@/components/ui/button';
import { whatsappLink } from '@/config/site';
import { lineFrom, useCart } from '@/lib/cart';
import { swatch } from '@/lib/colours';
import { usePrefs } from '@/lib/prefs';
import { cn } from '@/lib/utils';

export function PurchasePanel({ product }: { product: Product }) {
  const { add } = useCart();
  const { t, currency } = usePrefs();
  const first = product.variants.find((v) => v.stock > 0) ?? product.variants[0]!;
  const [colour, setColour] = useState(first.colour);
  const [size, setSize] = useState(first.size);
  const [quantity, setQuantity] = useState(1);

  const colours = [...new Set(product.variants.map((v) => v.colour))];
  const sizes = product.variants.filter((v) => v.colour === colour).sort((a, b) => compareSizes(a.size, b.size));
  const variant = sizes.find((v) => v.size === size) ?? sizes.find((v) => v.stock > 0) ?? sizes[0]!;
  const max = Math.min(variant.stock, 20);

  return (
    <div className="space-y-6">
      <Price price={product.price} compareAt={product.compareAt} currency={currency} wasLabel={t.product.was} className="block text-2xl" />
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t.shop.colour}: {colour}</legend>
        <div className="flex flex-wrap gap-2.5">
          {colours.map((c) => (
            <label key={c} title={c} className={cn('cursor-pointer rounded-full border-2 p-1 has-focus-visible:outline-2 has-focus-visible:outline-accent', c === colour ? 'border-fg' : 'border-transparent')}>
              <input type="radio" name="colour" className="sr-only" checked={c === colour} onChange={() => { setColour(c); setQuantity(1); }} />
              {swatch(c) ? <span className="block size-8 rounded-full border border-fg/20" style={{ background: swatch(c) }} /> : <span className="block px-3 py-1 text-sm">{c}</span>}
              <span className="sr-only">{c}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 flex w-full justify-between text-sm font-semibold">{t.shop.size}</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((v) => (
            <label key={v.id} className={cn('min-w-12 cursor-pointer rounded-md border px-4 py-2.5 text-center text-sm font-semibold has-focus-visible:outline-2 has-focus-visible:outline-accent', v.id === variant.id ? 'border-fg bg-fg text-bg' : 'border-line', v.stock === 0 && 'cursor-not-allowed line-through opacity-40')}>
              <input type="radio" name="size" className="sr-only" checked={v.id === variant.id} disabled={v.stock === 0} onChange={() => { setSize(v.size); setQuantity(1); }} />
              {v.size}
            </label>
          ))}
        </div>
        <p className="mt-2 flex justify-between text-sm text-muted">
          <span>{variant.stock === 0 ? t.product.outOfStock : variant.stock <= 3 ? `${variant.stock} ${t.product.only}` : t.product.inStock}</span>
          <Link href="/size-guide" className="underline">{t.nav.sizeGuide}</Link>
        </p>
      </fieldset>
      <div className="flex gap-3">
        <select aria-label={t.product.quantity} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} disabled={max === 0} className="h-13 rounded-md border border-line bg-surface px-3">
          {Array.from({ length: Math.max(max, 1) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
        </select>
        <Button size="lg" className="flex-1" disabled={max === 0 || priceIn(product.price, currency) === 0} onClick={() => add(lineFrom(product, variant.id, quantity))}>
          <ShoppingBag className="size-4" />{max === 0 ? t.product.soldOut : t.product.add}
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {product.ebayUrl && <a data-out="ebay" className={cn(buttonStyles({ variant: 'secondary', size: 'lg' }), !product.ebayUrl && 'hidden')} href={product.ebayUrl} target="_blank" rel="noreferrer">{t.product.ebay}</a>}
        <a data-out="whatsapp" className={cn(buttonStyles({ variant: 'secondary', size: 'lg' }), !product.ebayUrl && 'sm:col-span-2')} target="_blank" rel="noreferrer" href={whatsappLink(`Hello, I have a question about ${product.name} (${variant.size}, ${variant.colour}).`, currency === 'NGN' ? 1 : 0)}>
          <MessageCircle className="size-4" />{t.product.ask}
        </a>
      </div>
    </div>
  );
}
