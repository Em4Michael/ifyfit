'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { reviewSchema, type ReviewInput } from '@ifyfit/shared';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/field';
import { Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { usePrefs } from '@/lib/prefs';
import { cn } from '@/lib/utils';

export function ReviewForm({ productId }: { productId: string }) {
  const { t } = usePrefs();
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { productId, orderNumber: '', phone: '', rating: 0, body: '' },
  });
  const rating = Number(useWatch({ control, name: 'rating' }));

  const submit = handleSubmit(async (values) => {
    try {
      await api('/reviews', { method: 'POST', body: values });
      setResult({ ok: true, message: t.reviews.thanks });
    } catch (error) {
      setResult({ ok: false, message: (error as ApiError).message });
    }
  });

  if (result?.ok) return <Notice tone="success">{result.message}</Notice>;
  return (
    <details className="rounded-lg border border-line p-5">
      <summary className="font-semibold">{t.reviews.leave}</summary>
      <form onSubmit={submit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
        <fieldset className="sm:col-span-2">
          <legend className="mb-1 text-sm font-medium">{t.reviews.rating}</legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer rounded-sm p-1 has-focus-visible:outline-2 has-focus-visible:outline-accent">
                <input type="radio" value={n} className="sr-only" {...register('rating', { setValueAs: Number })} />
                <Star className={cn('size-6', n <= rating ? 'fill-gold text-gold' : 'text-muted')} aria-hidden />
                <span className="sr-only">{n} {t.reviews.stars}</span>
              </label>
            ))}
          </div>
          {errors.rating && <p className="text-sm text-danger">{t.reviews.choose}</p>}
        </fieldset>
        <Input label={t.reviews.orderNumber} placeholder="IF-XXXXXXX" error={errors.orderNumber?.message} {...register('orderNumber')} />
        <Input label={t.reviews.phone} type="tel" error={errors.phone?.message} {...register('phone')} />
        <Textarea label={t.reviews.body} className="sm:col-span-2" error={errors.body?.message} {...register('body')} />
        {result && <div className="sm:col-span-2"><Notice tone="error">{result.message}</Notice></div>}
        <Button type="submit" loading={isSubmitting} className="justify-self-start">{t.reviews.send}</Button>
      </form>
    </details>
  );
}
