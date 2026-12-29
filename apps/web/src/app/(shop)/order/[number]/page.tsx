'use client';
import { formatMoney, type Order, type StoreSettings } from '@ifyfit/shared';
import { Mail, MessageCircle } from 'lucide-react';
import { useParams, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { OrderDetails, OrderTimeline, StatusBadge } from '@/components/features/order-summary';
import { Button, ButtonLink, buttonStyles } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { ErrorState, ListSkeleton, Notice } from '@/components/ui/feedback';
import { mailtoLink, whatsappLink } from '@/config/site';
import { api, ApiError } from '@/lib/api';
import { usePrefs } from '@/lib/prefs';
import { readOrderToken } from '@/lib/order-token';
import { useApi } from '@/lib/use-api';

function PaymentPanel({ order, token, onUpdate }: { order: Order; token: string; onUpdate: (o: Order) => void }) {
  const { data: settings } = useApi<StoreSettings>('/settings');
  const { t } = usePrefs();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (order.status !== 'pending' || order.paymentStatus === 'paid') return null;

  const message = `Hello, this is my order ${order.number}.\n${order.items.map((i) => `${i.quantity} x ${i.name} (${i.size}, ${i.colour})`).join('\n')}\nTotal: ${formatMoney(order.total, order.currency)}\nName: ${order.customer.name}`;
  const bank = settings?.bank[order.currency];
  const report = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const reference = String(new FormData(event.currentTarget).get('reference'));
      onUpdate(await api<Order>(`/orders/${order.number}/payment-report`, { method: 'POST', body: { reference }, headers: { 'x-order-token': token } }));
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-4 rounded-lg border border-accent/40 bg-surface p-5">
      <h2 className="text-2xl">{order.paymentMethod === 'cash_on_delivery' ? t.order.onArrival : t.order.complete}</h2>
      <p className="text-sm text-muted">{t.payment[order.paymentMethod][1]}</p>
      {order.paymentMethod === 'bank_transfer' &&
        (bank?.accountNumber ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
            <dt className="text-muted">{t.order.bank}</dt><dd>{bank.bankName}</dd>
            <dt className="text-muted">{t.order.accountName}</dt><dd>{bank.accountName}</dd>
            <dt className="text-muted">{t.order.accountNumber}</dt><dd className="font-semibold tracking-wider">{bank.accountNumber}</dd>
            <dt className="text-muted">{t.order.amount}</dt><dd className="font-semibold">{formatMoney(order.total, order.currency)}</dd>
            {bank.extra && <><dt className="text-muted">{t.order.extra}</dt><dd>{bank.extra}</dd></>}
            <dt className="text-muted">{t.order.reference}</dt><dd>{order.number}</dd>
          </dl>
        ) : (
          <Notice>{t.order.askBank}</Notice>
        ))}
      {order.paymentStatus === 'reported' ? (
        <Notice tone="success">{t.order.checking}</Notice>
      ) : (
        order.paymentMethod !== 'cash_on_delivery' && (
          <form onSubmit={report} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Input name="reference" label={t.order.paidQuestion} required maxLength={80} className="flex-1" />
            <Button type="submit" loading={busy}>{t.order.paid}</Button>
          </form>
        )
      )}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <a className={buttonStyles({ variant: order.paymentMethod === 'whatsapp' ? 'primary' : 'secondary' })} href={whatsappLink(message, order.currency === 'NGN' ? 1 : 0)} target="_blank" rel="noreferrer"><MessageCircle className="size-4" />{t.order.sendWhatsapp}</a>
        <a className={buttonStyles({ variant: order.paymentMethod === 'email_invoice' ? 'primary' : 'secondary' })} href={mailtoLink(`Order ${order.number}`, message)}><Mail className="size-4" />{t.order.sendEmail}</a>
      </div>
    </section>
  );
}

function OrderView() {
  const { number } = useParams<{ number: string }>();
  const isNew = useSearchParams().get('new') === '1';
  const { t } = usePrefs();
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => setToken(readOrderToken(number)), [number]);
  const { data: order, error, loading, setData } = useApi<Order>(token === null ? null : `/orders/${number}`, { 'x-order-token': token ?? '' });

  if (error)
    return (
      <div className="space-y-4 py-16 text-center">
        <ErrorState message={t.order.locked} />
        <ButtonLink href="/track">{t.nav.track}</ButtonLink>
      </div>
    );
  if (token === null || loading || !order) return <div className="py-16"><ListSkeleton /></div>;

  return (
    <div className="space-y-8 py-10">
      <header>
        <p className="eyebrow mb-2">{t.order.number} {order.number}</p>
        <h1 className="mb-3 text-4xl sm:text-5xl">{isNew ? `${t.order.thanks}, ${order.customer.name.split(' ')[0]}` : t.order.yours}</h1>
        <StatusBadge order={order} />
        {isNew && <p className="mt-3 text-sm text-muted">{t.order.keep}</p>}
      </header>
      <PaymentPanel order={order} token={token} onUpdate={setData} />
      <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
        <OrderDetails order={order} />
        <OrderTimeline order={order} />
      </div>
    </div>
  );
}

export default function OrderPage() {
  return (
    <div className="container-page max-w-4xl">
      <Suspense fallback={<ListSkeleton />}><OrderView /></Suspense>
    </div>
  );
}
