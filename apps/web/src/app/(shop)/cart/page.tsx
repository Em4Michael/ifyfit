'use client';
import { formatMoney } from '@ifyfit/shared';
import { useEffect, useRef } from 'react';
import { CartLines } from '@/components/features/cart-lines';
import { PageHeader } from '@/components/shared/page-header';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState, ListSkeleton } from '@/components/ui/feedback';
import { useCart } from '@/lib/cart';
import { usePrefs } from '@/lib/prefs';

export default function CartPage() {
  const { lines, ready, subtotal, sync } = useCart();
  const { t, currency } = usePrefs();
  const synced = useRef(false);
  useEffect(() => {
    if (ready && !synced.current) {
      synced.current = true;
      void sync();
    }
  }, [ready, sync]);

  return (
    <div className="container-page max-w-3xl">
      <PageHeader title={t.cart.title} />
      <div className="py-6">
        {!ready ? <ListSkeleton rows={3} /> : lines.length === 0 ? (
          <EmptyState title={t.cart.empty} action={<ButtonLink href="/shop">{t.cart.browse}</ButtonLink>} />
        ) : (
          <>
            <CartLines />
            <div className="mt-6 space-y-3 border-t border-line pt-6">
              <p className="flex justify-between text-lg font-semibold"><span>{t.cart.subtotal}</span><span className="tabular-nums">{formatMoney(subtotal, currency)}</span></p>
              <ButtonLink href="/checkout" size="lg" className="w-full">{t.cart.checkout}</ButtonLink>
              <p className="text-center text-sm text-muted">{t.cart.noAccount}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
