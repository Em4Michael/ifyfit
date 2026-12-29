'use client';
import { formatMoney, type Order, type OrderStatus } from '@ifyfit/shared';
import { Check } from 'lucide-react';
import { ProductImage } from '@/components/shared/product-image';
import { usePrefs } from '@/lib/prefs';
import { cn, formatDateTime } from '@/lib/utils';

const STEPS: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export function StatusBadge({ order }: { order: Pick<Order, 'status'> }) {
  const { t } = usePrefs();
  const tone = order.status === 'cancelled' ? 'bg-danger/10 text-danger' : order.status === 'delivered' ? 'bg-success/10 text-success' : order.status === 'pending' ? 'bg-gold/20 text-gold-text' : 'bg-accent/10 text-accent';
  return <span className={cn('inline-block rounded-sm px-2 py-1 text-xs font-bold whitespace-nowrap', tone)}>{t.status[order.status]}</span>;
}

export function OrderTimeline({ order }: { order: Order }) {
  const { t } = usePrefs();
  if (order.status === 'cancelled') return <p className="text-sm text-danger">{t.order.cancelled}</p>;
  const current = STEPS.indexOf(order.status);
  return (
    <ol>
      {STEPS.map((step, i) => {
        const entry = order.history.find((h) => h.status === step);
        return (
          <li key={step} className="relative flex gap-3 pb-6 last:pb-0" aria-current={i === current ? 'step' : undefined}>
            {i < STEPS.length - 1 && <span className={cn('absolute top-6 bottom-0 left-3 w-px', i < current ? 'bg-accent' : 'bg-line')} />}
            <span className={cn('grid size-6 shrink-0 place-items-center rounded-full border', i <= current ? 'border-accent bg-accent text-accent-fg' : 'border-line')}>
              {i <= current && <Check className="size-3.5" aria-hidden />}
            </span>
            <span className={cn('text-sm', i > current && 'text-muted')}>
              <span className="block font-semibold">{t.status[step]}</span>
              {entry && <span className="block text-xs text-muted">{formatDateTime(entry.at)}{entry.note && `: ${entry.note}`}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetails({ order }: { order: Order }) {
  const { t } = usePrefs();
  const money = (n: number) => formatMoney(n, order.currency);
  return (
    <div className="space-y-6">
      <ul className="divide-y divide-line border-y border-line">
        {order.items.map((item) => (
          <li key={item.variantId} className="flex gap-4 py-3">
            <ProductImage src={item.image} alt={item.name} sizes="64px" className="h-20 w-16 shrink-0 rounded-md" />
            <div className="flex-1 text-sm">
              <p className="font-bold">{item.name}</p>
              <p className="text-muted">{item.size}, {item.colour}, {t.order.quantity} {item.quantity}</p>
            </div>
            <p className="text-sm font-bold">{money(item.price * item.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between"><dt>{t.cart.subtotal}</dt><dd>{money(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>{t.cart.delivery}, {order.delivery.zoneName}</dt><dd>{money(order.deliveryFee)}</dd></div>
        <div className="flex justify-between text-lg font-bold"><dt>{t.cart.total}</dt><dd>{money(order.total)}</dd></div>
      </dl>
      <div className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <h3 className="eyebrow mb-1">{t.order.deliverTo}</h3>
          <p>{order.customer.name}<br />{order.delivery.address}, {order.delivery.city} {order.delivery.postcode}<br />{order.delivery.country}<br />{order.customer.phone}</p>
          {order.delivery.note && <p className="mt-1 text-muted">{order.delivery.note}</p>}
        </div>
        <div>
          <h3 className="eyebrow mb-1">{t.checkout.payment}</h3>
          <p>{t.payment[order.paymentMethod][0]}<br />{t.paymentStatus[order.paymentStatus]}</p>
          {order.paymentReference && <p className="text-muted">{order.paymentReference}</p>}
        </div>
      </div>
    </div>
  );
}
