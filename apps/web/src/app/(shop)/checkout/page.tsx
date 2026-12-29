'use client';
import { formatMoney, priceIn, type Order, type StoreSettings } from '@ifyfit/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { OrderForm } from '@/components/features/order-form';
import { PageHeader } from '@/components/shared/page-header';
import { ProductImage } from '@/components/shared/product-image';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { usePrefs } from '@/lib/prefs';
import { saveOrderToken } from '@/lib/order-token';
import { useApi } from '@/lib/use-api';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { t, currency } = usePrefs();
  const { lines, ready, sync, clear } = useCart();
  const { data: settings, error, loading, reload } = useApi<StoreSettings>('/settings');
  const [placed, setPlaced] = useState(false);
  const synced = useRef(false);
  const defaults = useMemo(() => user && { name: user.name, email: user.email, phone: user.phone }, [user]);

  useEffect(() => {
    if (ready && !synced.current) {
      synced.current = true;
      void sync();
    }
  }, [ready, sync]);

  let content;
  if (placed) content = <ListSkeleton />;
  else if (error) content = <ErrorState message={error.message} onRetry={reload} />;
  else if (!ready || loading || !settings) content = <ListSkeleton />;
  else if (lines.length === 0) content = <EmptyState title={t.cart.empty} action={<ButtonLink href="/shop">{t.cart.browse}</ButtonLink>} />;
  else
    content = (
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {!user && <p className="mb-6 text-sm text-muted">{t.checkout.guest} <Link href="/login?next=/checkout" className="underline">{t.nav.signIn}</Link> {t.checkout.signInHint}</p>}
          <OrderForm
            lines={lines}
            settings={settings}
            currency={currency}
            defaults={defaults ?? undefined}
            submitLabel={t.checkout.place}
            onSubmit={async (payload) => {
              try {
                const { order, token } = await api<{ order: Order; token: string }>('/orders', { method: 'POST', body: payload });
                saveOrderToken(order.number, token);
                setPlaced(true);
                clear();
                router.push(`/order/${order.number}?new=1`);
              } catch (e) {
                await sync();
                throw e;
              }
            }}
          />
        </div>
        <aside className="h-fit rounded-lg border border-line p-5 lg:sticky lg:top-24">
          <h2 className="mb-3 text-2xl">{t.checkout.inBag}</h2>
          <ul className="space-y-3">
            {lines.map((l) => (
              <li key={l.variantId} className="flex gap-3 text-sm">
                <ProductImage src={l.image} alt={l.name} sizes="56px" className="h-16 w-14 shrink-0 rounded-md" />
                <span className="flex-1">{l.name}<span className="block text-muted">{l.size}, {l.colour} × {l.quantity}</span></span>
                <span className="tabular-nums">{formatMoney(priceIn(l.price, currency) * l.quantity, currency)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    );

  return (
    <div className="container-page">
      <PageHeader title={t.checkout.title} />
      <div className="py-8">{content}</div>
    </div>
  );
}
