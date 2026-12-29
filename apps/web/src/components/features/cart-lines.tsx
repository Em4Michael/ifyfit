'use client';
import { formatMoney, priceIn } from '@ifyfit/shared';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { ProductImage } from '@/components/shared/product-image';
import { useCart } from '@/lib/cart';
import { usePrefs } from '@/lib/prefs';

export function CartLines() {
  const { lines, setQuantity, setOpen } = useCart();
  const { t, currency } = usePrefs();
  return (
    <ul className="divide-y divide-line">
      <AnimatePresence initial={false}>
        {lines.map((line) => (
          <motion.li key={line.variantId} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="flex gap-4 py-4">
              <ProductImage src={line.image} alt={line.name} sizes="80px" className="h-24 w-20 shrink-0 rounded-md" />
              <div className="flex min-w-0 flex-1 flex-col">
                <Link href={`/shop/${line.slug}`} onClick={() => setOpen(false)} className="text-sm font-bold">{line.name}</Link>
                <p className="text-xs text-muted">{line.size}, {line.colour}</p>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <div className="flex items-center rounded-md border border-line">
                    <button type="button" className="p-2" aria-label={`${t.cart.fewer}: ${line.name}`} onClick={() => setQuantity(line.variantId, line.quantity - 1)}><Minus className="size-3.5" /></button>
                    <span className="w-7 text-center text-sm">{line.quantity}</span>
                    <button type="button" className="p-2 disabled:opacity-30" aria-label={`${t.cart.more}: ${line.name}`} disabled={line.quantity >= Math.min(line.stock, 20)} onClick={() => setQuantity(line.variantId, line.quantity + 1)}><Plus className="size-3.5" /></button>
                  </div>
                  <span className="text-sm font-semibold">{formatMoney(priceIn(line.price, currency) * line.quantity, currency)}</span>
                  <button type="button" className="p-2 text-muted hover:text-danger" aria-label={`${t.cart.remove}: ${line.name}`} onClick={() => setQuantity(line.variantId, 0)}><Trash2 className="size-4" /></button>
                </div>
              </div>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
