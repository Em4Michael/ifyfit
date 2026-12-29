'use client';
import type { Post } from '@ifyfit/shared';
import Link from 'next/link';
import { AdminHeader } from '@/components/features/admin-header';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { useApi } from '@/lib/use-api';

export default function AdminBlogPage() {
  const { data, error, reload } = useApi<Post[]>('/admin/posts');
  return (
    <>
      <AdminHeader title="Blog"><ButtonLink href="/admin/blog/new">Write article</ButtonLink></AdminHeader>
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : data.length === 0 ? <EmptyState title="No articles yet" /> : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {data.map((p) => (
            <li key={p.id}><Link href={`/admin/blog/${p.id}`} className="flex justify-between gap-3 p-4 text-sm hover:bg-fg/5"><strong>{p.title}</strong><span className="text-muted capitalize">{p.status}</span></Link></li>
          ))}
        </ul>
      )}
    </>
  );
}
