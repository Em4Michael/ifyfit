'use client';
import type { Review } from '@ifyfit/shared';
import { AdminHeader } from '@/components/features/admin-header';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { formatDate } from '@/lib/utils';

export default function ReviewsPage() {
  const { data, error, reload } = useApi<Review[]>('/admin/reviews');
  const moderate = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await api(`/admin/reviews/${id}`, { method: 'PATCH', body: { status } });
      reload();
    } catch (e) {
      window.alert((e as ApiError).message);
    }
  };
  return (
    <>
      <AdminHeader title="Reviews" />
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : data.length === 0 ? <EmptyState title="No reviews yet">Reviews from delivered orders appear here for approval.</EmptyState> : (
        <ul className="space-y-3">
          {data.map((r) => (
            <li key={r.id} className="rounded-lg border border-line bg-surface p-4 text-sm">
              <p className="font-semibold">{r.productName}: {r.rating} out of 5</p>
              <p className="my-2">{r.body}</p>
              <p className="text-muted">{r.name}, {formatDate(r.createdAt)}, {r.status}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" disabled={r.status === 'approved'} onClick={() => moderate(r.id, 'approved')}>Approve</Button>
                <Button size="sm" variant="secondary" disabled={r.status === 'rejected'} onClick={() => moderate(r.id, 'rejected')}>Reject</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
