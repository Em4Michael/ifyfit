'use client';
import { formatMoney, type Order } from '@ifyfit/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { StatusBadge } from '@/components/features/order-summary';
import { PageHeader } from '@/components/shared/page-header';
import { Button, ButtonLink } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { useAuth } from '@/lib/auth';
import { usePrefs } from '@/lib/prefs';
import { useApi } from '@/lib/use-api';
import { formatDate } from '@/lib/utils';

export default function AccountPage() {
  const router = useRouter();
  const { t } = usePrefs();
  const { user, ready, logout } = useAuth();
  const { data, error, reload } = useApi<Order[]>(user ? '/orders/mine' : null);
  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/account');
  }, [ready, user, router]);

  if (!user) return <div className="container-page py-16"><ListSkeleton /></div>;
  return (
    <div className="container-page max-w-3xl">
      <PageHeader eyebrow={user.email} title={`${t.account.hello}, ${user.name.split(' ')[0]}`} />
      <div className="py-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl">{t.account.orders}</h2>
          <Button variant="secondary" size="sm" onClick={async () => { await logout(); router.push('/'); }}>{t.account.signOut}</Button>
        </div>
        {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : data.length === 0 ? (
          <EmptyState title={t.account.none} action={<ButtonLink href="/shop">{t.account.start}</ButtonLink>} />
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {data.map((o) => (
              <li key={o.id}>
                <Link href={`/order/${o.number}`} className="flex items-center justify-between gap-4 py-4 hover:bg-fg/5">
                  <span><span className="block font-semibold">{o.number}</span><span className="text-sm text-muted">{formatDate(o.createdAt)}</span></span>
                  <StatusBadge order={o} />
                  <span className="tabular-nums">{formatMoney(o.total, o.currency)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
