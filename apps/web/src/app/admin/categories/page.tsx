'use client';
import { categorySchema, type Category } from '@ifyfit/shared';
import { useState, type FormEvent } from 'react';
import { AdminHeader } from '@/components/features/admin-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { ErrorState, ListSkeleton, Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { useApi } from '@/lib/use-api';

function CategoryForm({ category, onSaved }: { category?: Category; onSaved: () => void }) {
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const parsed = categorySchema.safeParse({ ...data, position: Number(data.position) });
    if (!parsed.success) return setFailure(parsed.error.issues[0]!.message);
    setBusy(true);
    setFailure('');
    try {
      await api(category ? `/admin/categories/${category.id}` : '/admin/categories', { method: category ? 'PUT' : 'POST', body: parsed.data });
      if (!category) form.reset();
      onSaved();
    } catch (e) {
      setFailure((e as ApiError).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!window.confirm(`Delete the category ${category!.name}?`)) return;
    try {
      await api(`/admin/categories/${category!.id}`, { method: 'DELETE' });
      onSaved();
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-[1fr_1.5fr_1.5fr_5rem]">
      <Input label="Name" name="name" defaultValue={category?.name} />
      <Input label="Description" name="description" defaultValue={category?.description} />
      <Input label="Image link" name="imageUrl" type="url" defaultValue={category?.imageUrl} />
      <Input label="Order" name="position" type="number" min={0} defaultValue={category?.position ?? 0} />
      <div className="flex gap-2 sm:col-span-4">
        <Button type="submit" size="sm" loading={busy}>{category ? 'Save' : 'Add category'}</Button>
        {category && <Button size="sm" variant="danger" onClick={remove}>Delete</Button>}
      </div>
      {failure && <div className="sm:col-span-4"><Notice tone="error">{failure}</Notice></div>}
    </form>
  );
}

export default function CategoriesPage() {
  const { data, error, reload } = useApi<Category[]>('/categories');
  return (
    <>
      <AdminHeader title="Categories" />
      {error ? <ErrorState message={error.message} onRetry={reload} /> : !data ? <ListSkeleton /> : (
        <div className="space-y-3">
          {data.map((c) => <CategoryForm key={c.id} category={c} onSaved={reload} />)}
          <h2 className="pt-4 text-2xl">New category</h2>
          <CategoryForm onSaved={reload} />
        </div>
      )}
    </>
  );
}
