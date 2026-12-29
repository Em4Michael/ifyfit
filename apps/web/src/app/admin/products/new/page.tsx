'use client';
import type { Category } from '@ifyfit/shared';
import { AdminHeader } from '@/components/features/admin-header';
import { ProductForm } from '@/components/features/product-form';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState, ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { useApi } from '@/lib/use-api';

export default function NewProductPage() {
  const { data, error, reload } = useApi<Category[]>('/categories');
  return (
    <>
      <AdminHeader title="Add product" />
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : data.length === 0 ? (
        <EmptyState title="Create a category first" action={<ButtonLink href="/admin/categories">Add a category</ButtonLink>} />
      ) : <ProductForm categories={data} />}
    </>
  );
}
