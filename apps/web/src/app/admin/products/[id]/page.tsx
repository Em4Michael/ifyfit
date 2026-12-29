'use client';
import type { Category, Product } from '@ifyfit/shared';
import { useParams } from 'next/navigation';
import { AdminHeader } from '@/components/features/admin-header';
import { ProductForm } from '@/components/features/product-form';
import { ErrorState, ListSkeleton } from '@/components/ui/feedback';
import { useApi } from '@/lib/use-api';

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const product = useApi<Product>(`/admin/products/${id}`);
  const categories = useApi<Category[]>('/categories');
  const error = product.error ?? categories.error;
  return (
    <>
      <AdminHeader title="Edit product" />
      {error ? <ErrorState message={error.message} onRetry={() => { product.reload(); categories.reload(); }} /> : !product.data || !categories.data ? <ListSkeleton /> : <ProductForm product={product.data} categories={categories.data} />}
    </>
  );
}
