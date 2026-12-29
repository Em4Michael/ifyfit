'use client';
import type { Category } from '@ifyfit/shared';
import { Search, SlidersHorizontal } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox, Input, Select } from '@/components/ui/field';
import { Sheet } from '@/components/ui/sheet';
import { usePrefs } from '@/lib/prefs';
import { cn } from '@/lib/utils';

/** Filters live in the URL, so results can be shared and the back button works. */
export function CatalogFilters({ categories, sizes, colours }: { categories: Category[]; sizes: string[]; colours: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { t } = usePrefs();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const apply = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    next.delete('page');
    for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key);
    startTransition(() => router.push(`${pathname}?${next}`, { scroll: false }));
  };
  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    apply({ q: String(new FormData(event.currentTarget).get('q') ?? '').trim() });
  };
  const submitPrice = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    apply({ min: String(data.get('min') ?? ''), max: String(data.get('max') ?? '') });
    setOpen(false);
  };
  const category = params.get('category') ?? '';

  return (
    <div className={cn('space-y-4 py-6 transition-opacity', pending && 'opacity-60')}>
      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={submitSearch} role="search" className="relative min-w-52 flex-1">
          <Search className="absolute top-3.5 left-3 size-4 text-muted" aria-hidden />
          <input key={params.get('q')} name="q" defaultValue={params.get('q') ?? ''} placeholder={t.shop.search} aria-label={t.shop.searchLabel} className="h-11 w-full rounded-md border border-line bg-surface pr-3 pl-9 text-base sm:text-sm" />
        </form>
        <Button variant="secondary" onClick={() => setOpen(true)}><SlidersHorizontal className="size-4" />{t.shop.filters}</Button>
        <select aria-label={t.shop.sort} value={params.get('sort') ?? 'newest'} onChange={(e) => apply({ sort: e.target.value })} className="h-11 rounded-md border border-line bg-surface px-3 text-sm">
          <option value="newest">{t.shop.newest}</option>
          <option value="price_asc">{t.shop.priceAsc}</option>
          <option value="price_desc">{t.shop.priceDesc}</option>
          <option value="popular">{t.shop.popular}</option>
          <option value="rating">{t.shop.rating}</option>
        </select>
      </div>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1">
        {[{ slug: '', name: t.shop.all }, ...categories].map((c) => (
          <button key={c.slug} type="button" aria-pressed={category === c.slug} onClick={() => apply({ category: c.slug })} className={cn('rounded-full border px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors', category === c.slug ? 'border-fg bg-fg text-bg' : 'border-line hover:border-fg/40')}>
            {c.name}
          </button>
        ))}
      </div>
      <Sheet open={open} onOpenChange={setOpen} title={t.shop.filters}>
        <div className="space-y-6 p-5">
          <Select label={t.shop.size} value={params.get('size') ?? ''} onChange={(e) => apply({ size: e.target.value })}>
            <option value="">{t.shop.any}</option>
            {sizes.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Select label={t.shop.colour} value={params.get('colour') ?? ''} onChange={(e) => apply({ colour: e.target.value })}>
            <option value="">{t.shop.any}</option>
            {colours.map((c) => <option key={c}>{c}</option>)}
          </Select>
          <Checkbox label={t.shop.inStock} checked={params.get('inStock') === '1'} onChange={(e) => apply({ inStock: e.target.checked ? '1' : '' })} />
          <Checkbox label={t.shop.onSale} checked={params.get('sale') === '1'} onChange={(e) => apply({ sale: e.target.checked ? '1' : '' })} />
          <form onSubmit={submitPrice} className="grid grid-cols-2 gap-3">
            <Input label={t.shop.min} name="min" type="number" min={0} defaultValue={params.get('min') ?? ''} />
            <Input label={t.shop.max} name="max" type="number" min={0} defaultValue={params.get('max') ?? ''} />
            <Button type="submit" className="col-span-2">{t.shop.apply}</Button>
          </form>
          <Button variant="ghost" className="w-full" onClick={() => { router.push(pathname); setOpen(false); }}>{t.shop.clear}</Button>
        </div>
      </Sheet>
    </div>
  );
}
