'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, toMinor, type Category, type Product, type ProductInput } from '@ifyfit/shared';
import { Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import type { z } from 'zod';
import { Button, ButtonLink } from '@/components/ui/button';
import { Checkbox, Input, Select, Textarea } from '@/components/ui/field';
import { Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { ImageField } from './image-field';

const EMPTY = {
  name: '', summary: '', description: '', italian: { name: '', summary: '', description: '' }, images: [], price: { gbp: 0, ngn: 0 }, compareAt: { gbp: 0, ngn: 0 },
  variants: [{ size: 'M', colour: 'Black', stock: 1 }], material: '', care: '', ebayUrl: '', featured: false, inGallery: false, status: 'active' as const,
};
const PRICES = [
  ['price.gbp', 'Price (£)'], ['price.ngn', 'Price (₦)'], ['compareAt.gbp', 'Was (£), for offers'], ['compareAt.ngn', 'Was (₦), for offers'],
] as const;

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const router = useRouter();
  const [failure, setFailure] = useState('');
  const [bulk, setBulk] = useState({ sizes: 'S, M, L, XL', colour: '', stock: 5 });
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.input<typeof productSchema>, unknown, ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: product ? { ...product, categoryId: product.category.id } : { ...EMPTY, categoryId: categories[0]?.id ?? '' },
  });
  // keyName avoids clashing with the variant's own "id", which the server needs back.
  const variants = useFieldArray({ control, name: 'variants', keyName: 'key' });

  const submit = handleSubmit(async (values) => {
    setFailure('');
    try {
      await api(product ? `/admin/products/${product.id}` : '/admin/products', { method: product ? 'PUT' : 'POST', body: values });
      router.push('/admin/products');
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  });
  const addColour = () => {
    if (!bulk.colour.trim()) return;
    variants.append(bulk.sizes.split(',').map((s) => s.trim()).filter(Boolean).map((size) => ({ size, colour: bulk.colour.trim(), stock: bulk.stock })));
    setBulk({ ...bulk, colour: '' });
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-3xl space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" className="sm:col-span-2" error={errors.name?.message} {...register('name')} />
        <Select label="Category" error={errors.categoryId?.message} {...register('categoryId')}>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select label="Status" {...register('status')}>
          <option value="active">Active: visible in the shop</option>
          <option value="draft">Draft: hidden</option>
          <option value="archived">Archived</option>
        </Select>
        {PRICES.map(([name, label]) => {
          const [group, key] = name.split('.') as ['price' | 'compareAt', 'gbp' | 'ngn'];
          return (
            <Controller key={name} control={control} name={name} render={({ field }) => (
              <Input label={label} type="number" min={0} step="0.01" defaultValue={field.value ? field.value / 100 : ''} onChange={(e) => field.onChange(toMinor(Number(e.target.value)))} onBlur={field.onBlur} error={errors[group]?.[key]?.message} />
            )} />
          );
        })}
        {(errors.compareAt?.message || errors.compareAt?.root?.message) && <p className="text-sm text-danger sm:col-span-2">{errors.compareAt.message ?? errors.compareAt.root?.message}</p>}
        <Input label="Short summary" className="sm:col-span-2" error={errors.summary?.message} {...register('summary')} />
        <Textarea label="Full description" className="sm:col-span-2" error={errors.description?.message} {...register('description')} />
        <Input label="Material" {...register('material')} />
        <Input label="Care instructions" {...register('care')} />
        <Input label="eBay listing link (optional)" type="url" className="sm:col-span-2" error={errors.ebayUrl?.message} {...register('ebayUrl')} />
      </div>

      <details className="rounded-lg border border-line p-4">
        <summary className="text-sm font-semibold">Italian text (optional)</summary>
        <div className="mt-4 space-y-4">
          <Input label="Nome" {...register('italian.name')} />
          <Input label="Sintesi" {...register('italian.summary')} />
          <Textarea label="Descrizione" {...register('italian.description')} />
        </div>
      </details>

      <Controller control={control} name="images" render={({ field }) => <ImageField value={field.value} onChange={field.onChange} error={errors.images ? 'Check the picture links' : undefined} />} />

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Sizes, colours and stock</legend>
        {variants.fields.map((field, i) => (
          <div key={field.key} className="flex items-start gap-2">
            <Input label="Size" className="w-24" error={errors.variants?.[i]?.size?.message} {...register(`variants.${i}.size`)} />
            <Input label="Colour" className="flex-1" error={errors.variants?.[i]?.colour?.message} {...register(`variants.${i}.colour`)} />
            <Input label="Stock" type="number" min={0} className="w-24" error={errors.variants?.[i]?.stock?.message} {...register(`variants.${i}.stock`, { valueAsNumber: true })} />
            <Button variant="ghost" size="icon" className="mt-7" aria-label="Remove row" disabled={variants.fields.length === 1} onClick={() => variants.remove(i)}><Trash2 className="size-4" /></Button>
          </div>
        ))}
        {(errors.variants?.root?.message || errors.variants?.message) && <p className="text-sm text-danger">{errors.variants?.root?.message ?? errors.variants?.message}</p>}
        <div className="flex flex-wrap items-end gap-2 rounded-lg bg-tint p-3">
          <Input label="Add a colour" placeholder="Pink" value={bulk.colour} onChange={(e) => setBulk({ ...bulk, colour: e.target.value })} />
          <Input label="In sizes" value={bulk.sizes} onChange={(e) => setBulk({ ...bulk, sizes: e.target.value })} />
          <Input label="Stock each" type="number" min={0} className="w-24" value={bulk.stock} onChange={(e) => setBulk({ ...bulk, stock: Number(e.target.value) })} />
          <Button variant="secondary" className="bg-surface" onClick={addColour}><Plus className="size-4" />Add</Button>
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-6">
        <Checkbox label="Feature on the home page" {...register('featured')} />
        <Checkbox label="Show in the gallery" {...register('inGallery')} />
      </div>

      {failure && <Notice tone="error">{failure}</Notice>}
      <div className="flex gap-3">
        <Button type="submit" loading={isSubmitting}>{product ? 'Save changes' : 'Add product'}</Button>
        <ButtonLink href="/admin/products" variant="ghost">Cancel</ButtonLink>
      </div>
    </form>
  );
}
