'use client';
import { formatMoney } from '@ifyfit/shared';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { Sheet } from '@/components/ui/sheet';
import { useCart } from '@/lib/cart';
import { usePrefs } from '@/lib/prefs';
import { CartLines } from './cart-lines';

export function CartDrawer() {
  const { open, setOpen, lines, subtotal } = useCart();
  const { t, currency } = usePrefs();
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname, setOpen]);

  return (
    <Sheet open={open} onOpenChange={setOpen} title={t.cart.title}>
      {lines.length === 0 ? (
        <div className="p-5"><EmptyState title={t.cart.empty} action={<ButtonLink href="/shop" onClick={() => setOpen(false)}>{t.cart.browse}</ButtonLink>} /></div>
      ) : (
        <>
          <div className="flex-1 px-5"><CartLines /></div>
          <div className="sticky bottom-0 space-y-3 border-t border-line bg-bg p-5">
            <div className="flex justify-between text-sm"><span>{t.cart.subtotal}</span><span className="font-semibold">{formatMoney(subtotal, currency)}</span></div>
            <p className="text-xs text-muted">{t.cart.atCheckout}</p>
            <ButtonLink href="/checkout" size="lg" className="w-full">{t.cart.checkout}</ButtonLink>
            <ButtonLink href="/cart" variant="ghost" className="w-full">{t.cart.view}</ButtonLink>
          </div>
        </>
      )}
    </Sheet>
  );
}
