'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { orderLookupSchema, type Order } from '@ifyfit/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { PageHeader } from '@/components/shared/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { saveOrderToken } from '@/lib/order-token';
import { usePrefs } from '@/lib/prefs';

export default function TrackPage() {
  const router = useRouter();
  const { t } = usePrefs();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.input<typeof orderLookupSchema>>({ resolver: zodResolver(orderLookupSchema) });
  const submit = handleSubmit(async (values) => {
    setFailure('');
    try {
      const { order, token } = await api<{ order: Order; token: string }>('/orders/lookup', { method: 'POST', body: values });
      saveOrderToken(order.number, token);
      router.push(`/order/${order.number}`);
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  });

  return (
    <div className="container-page max-w-lg">
      <PageHeader title={t.track.title}>{t.track.hint}</PageHeader>
      <form onSubmit={submit} noValidate className="space-y-4 py-8">
        <Input label={t.reviews.orderNumber} placeholder="IF-XXXXXXX" autoCapitalize="characters" error={errors.number?.message} {...register('number')} />
        <Input label={t.checkout.phone} type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
        {failure && <Notice tone="error">{failure}</Notice>}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>{t.track.find}</Button>
      </form>
    </div>
  );
}
