'use client';
import type { Post } from '@ifyfit/shared';
import { useParams } from 'next/navigation';
import { AdminHeader } from '@/components/features/admin-header';
import { PostForm } from '@/components/features/post-form';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { useApi } from '@/lib/use-api';

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useApi<Post[]>('/admin/posts');
  const post = data?.find((p) => p.id === id);
  return (
    <>
      <AdminHeader title="Edit article" />
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : post ? <PostForm post={post} /> : <ErrorState message="Article not found" />}
    </>
  );
}
