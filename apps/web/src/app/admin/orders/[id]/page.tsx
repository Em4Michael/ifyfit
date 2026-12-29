'use client';
import { nextStatuses, statusLabel, type Order, type OrderStatus } from '@ifyfit/shared';
import { MessageCircle } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { AdminHeader } from '@/components/features/admin-header';
import { OrderDetails, OrderTimeline, StatusBadge } from '@/components/features/order-summary';
import { Button, buttonStyles } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { ErrorState, ListSkeleton, Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { useApi } from '@/lib/use-api';

/** Local numbers starting with 0 get the country code for the order's currency. */
const whatsapp = (phone: string, text: string, code: string) => {
  const digits = phone.replace(/\D/g, '').replace(/^0(?!0)/, code).replace(/^00/, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

export default function AdminOrderPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, error, reload, setData } = useApi<Order>(`/admin/orders/${id}`);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [failure, setFailure] = useState('');

  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!order) return <ListSkeleton />;

  const move = async (status: OrderStatus) => {
    if (status === 'cancelled' && !window.confirm(`Cancel order ${order.number}? Its items go back into stock.`)) return;
    setBusy(status);
    setFailure('');
    try {
      setData(await api<Order>(`/admin/orders/${id}/status`, { method: 'PATCH', body: { status, note: note || undefined } }));
      setNote('');
    } catch (e) {
      setFailure((e as ApiError).message);
    } finally {
      setBusy(null);
    }
  };
  const actionLabel = (s: OrderStatus) =>
    s === 'cancelled' ? 'Cancel order' : s === 'confirmed' ? (order.paymentMethod === 'cash_on_delivery' ? 'Confirm order' : 'Confirm payment received') : `Mark ${statusLabel(s).toLowerCase()}`;

  return (
    <>
      <AdminHeader title={order.number}>
        <StatusBadge order={order} />
        <a className={buttonStyles({ variant: 'secondary', size: 'sm' })} target="_blank" rel="noreferrer" href={whatsapp(order.customer.phone, `Hello ${order.customer.name}, about your order ${order.number}:`, order.currency === 'NGN' ? '234' : '44')}><MessageCircle className="size-4" />WhatsApp customer</a>
      </AdminHeader>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="rounded-lg border border-line bg-surface p-5"><OrderDetails order={order} /></div>
        <div className="space-y-6">
          {nextStatuses(order.status).length > 0 && (
            <section className="space-y-3 rounded-lg border border-line bg-surface p-5">
              <h2 className="text-2xl">Next step</h2>
              {order.paymentStatus === 'reported' && <Notice>The customer says they have paid. Check your account before confirming.</Notice>}
              <Input label="Note to customer (optional)" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
              <div className="flex flex-wrap gap-2">
                {nextStatuses(order.status).map((s) => (
                  <Button key={s} variant={s === 'cancelled' ? 'danger' : 'primary'} loading={busy === s} disabled={busy !== null} onClick={() => move(s)}>{actionLabel(s)}</Button>
                ))}
              </div>
              {failure && <Notice tone="error">{failure}</Notice>}
            </section>
          )}
          <section className="rounded-lg border border-line bg-surface p-5"><h2 className="mb-4 text-2xl">Progress</h2><OrderTimeline order={order} /></section>
        </div>
      </div>
    </>
  );
}
