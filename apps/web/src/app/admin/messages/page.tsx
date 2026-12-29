'use client';
import type { ContactMessage } from '@ifyfit/shared';
import { AdminHeader } from '@/components/features/admin-header';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { api } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { cn, formatDateTime } from '@/lib/utils';

export default function MessagesPage() {
  const { data, error, reload } = useApi<ContactMessage[]>('/admin/messages');
  return (
    <>
      <AdminHeader title="Messages" />
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : data.length === 0 ? <EmptyState title="No messages yet" /> : (
        <ul className="space-y-3">
          {data.map((m) => (
            <li key={m.id} className={cn('rounded-lg border bg-surface p-4 text-sm', m.read ? 'border-line' : 'border-gold')}>
              <p className="font-semibold">{m.name} <span className="mx-1 rounded-sm bg-tint px-1.5 py-0.5 text-xs font-semibold capitalize">{m.topic}</span> <span className="font-normal text-muted">{formatDateTime(m.createdAt)}{!m.read && ', new'}</span></p>
              <p className="my-2 whitespace-pre-line">{m.message}</p>
              <p><a className="underline" href={`mailto:${m.email}`}>{m.email}</a> {m.phone && <a className="ml-3 underline" href={`tel:${m.phone}`}>{m.phone}</a>}</p>
              {!m.read && <Button size="sm" variant="secondary" className="mt-3" onClick={async () => { await api(`/admin/messages/${m.id}/read`, { method: 'PATCH' }).catch(() => {}); reload(); }}>Mark as read</Button>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
