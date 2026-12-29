'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { PAYMENT_METHODS, formatMoney, orderSchema, priceIn, type Currency, type StoreSettings } from '@ifyfit/shared';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { Notice } from '@/components/ui/feedback';
import { ApiError } from '@/lib/api';
import type { CartLine } from '@/lib/cart';
import { usePrefs } from '@/lib/prefs';
import { cn } from '@/lib/utils';

const formSchema = orderSchema.pick({ customer: true, delivery: true, paymentMethod: true });
export type OrderFormValues = z.input<typeof formSchema>;
type Payload = z.output<typeof orderSchema>;

interface Props {
  lines: CartLine[];
  settings: StoreSettings;
  currency: Currency;
  /** The shop may record any payment method, including ones hidden from shoppers. */
  anyMethod?: boolean;
  defaults?: { name: string; email: string; phone: string };
  submitLabel: string;
  onSubmit: (payload: Payload) => Promise<void>;
}

export function OrderForm({ lines, settings, currency, anyMethod, defaults, submitLabel, onSubmit }: Props) {
  const { t } = usePrefs();
  const [failure, setFailure] = useState('');
  const zones = settings.zones.filter((z) => z.currency === currency);
  const methods = anyMethod ? [...PAYMENT_METHODS] : settings.methods[currency];
  const { register, handleSubmit, control, reset, getValues, setValue, setError, formState: { errors, isSubmitting } } = useForm<OrderFormValues, unknown, z.output<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer: defaults ?? { name: '', email: '', phone: '' },
      delivery: { zoneId: zones[0]?.id ?? '', address: '', city: '', postcode: '', country: currency === 'NGN' ? 'Nigeria' : 'United Kingdom', note: '' },
      paymentMethod: methods[0],
    },
  });

  useEffect(() => {
    if (defaults) reset({ ...getValues(), customer: defaults });
  }, [defaults, reset, getValues]);
  // Changing region swaps the delivery areas and payment methods.
  useEffect(() => {
    setValue('delivery.zoneId', zones[0]?.id ?? '');
    setValue('delivery.country', currency === 'NGN' ? 'Nigeria' : 'United Kingdom');
    if (!methods.includes(getValues('paymentMethod'))) setValue('paymentMethod', methods[0]!);
  }, [currency]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new key whenever the items or currency change; repeat clicks reuse it.
  const signature = currency + lines.map((l) => `${l.variantId}:${l.quantity}`).join();
  const idempotencyKey = useMemo(() => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`, [signature]); // eslint-disable-line react-hooks/exhaustive-deps

  const zoneId = useWatch({ control, name: 'delivery.zoneId' });
  const method = useWatch({ control, name: 'paymentMethod' });
  const subtotal = lines.reduce((n, l) => n + priceIn(l.price, currency) * l.quantity, 0);
  const fee = zones.find((z) => z.id === zoneId)?.fee ?? 0;
  const money = (n: number) => formatMoney(n, currency);

  const submit = handleSubmit(async (values) => {
    setFailure('');
    try {
      await onSubmit({ ...values, idempotencyKey, items: lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })) });
    } catch (error) {
      if (error instanceof ApiError) {
        for (const [path, message] of Object.entries(error.fields ?? {})) setError(path as 'customer.name', { message });
        setFailure(error.message);
      } else setFailure(t.checkout.failed);
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-10">
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-bold">{t.checkout.contact}</legend>
        <Input label={t.checkout.name} autoComplete="name" className="sm:col-span-2" error={errors.customer?.name?.message} {...register('customer.name')} />
        <Input label={t.checkout.email} type="email" autoComplete="email" error={errors.customer?.email?.message} {...register('customer.email')} />
        <Input label={t.checkout.phone} type="tel" autoComplete="tel" error={errors.customer?.phone?.message} {...register('customer.phone')} />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-4 font-display text-xl font-bold">{t.checkout.deliveryTitle}</legend>
        <Select label={t.checkout.area} className="sm:col-span-2" error={errors.delivery?.zoneId?.message} {...register('delivery.zoneId')}>
          {zones.map((z) => <option key={z.id} value={z.id}>{z.name} ({money(z.fee)})</option>)}
        </Select>
        <Input label={t.checkout.address} autoComplete="street-address" className="sm:col-span-2" error={errors.delivery?.address?.message} {...register('delivery.address')} />
        <Input label={t.checkout.city} autoComplete="address-level2" error={errors.delivery?.city?.message} {...register('delivery.city')} />
        <Input label={t.checkout.postcode} autoComplete="postal-code" error={errors.delivery?.postcode?.message} {...register('delivery.postcode')} />
        <Input label={t.checkout.country} autoComplete="country-name" error={errors.delivery?.country?.message} {...register('delivery.country')} />
        <Input label={t.checkout.note} error={errors.delivery?.note?.message} {...register('delivery.note')} />
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="mb-2 font-display text-xl font-bold">{t.checkout.payment}</legend>
        <p className="pb-2 text-sm text-muted">{t.checkout.soon}</p>
        {methods.map((value) => (
          <label key={value} className={cn('flex cursor-pointer gap-3 rounded-md border p-4 transition-colors', method === value ? 'border-accent bg-accent/5' : 'border-line hover:border-fg/30')}>
            <input type="radio" value={value} className="mt-1 accent-[var(--accent)]" {...register('paymentMethod')} />
            <span>
              <span className="block text-sm font-bold">{t.payment[value][0]}</span>
              <span className="block text-sm text-muted">{t.payment[value][1]}</span>
            </span>
          </label>
        ))}
        {method === 'reserve' && <p className="text-sm text-muted">{t.checkout.reserveHint} {settings.reservationHours} {t.checkout.hours}.</p>}
      </fieldset>

      <div className="space-y-3 border-t border-line pt-5">
        <dl className="space-y-1.5 text-sm">
          <div className="flex justify-between"><dt>{t.cart.subtotal}</dt><dd>{money(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{t.cart.delivery}</dt><dd>{money(fee)}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>{t.cart.total}</dt><dd>{money(subtotal + fee)}</dd></div>
        </dl>
        {failure && <Notice tone="error">{failure}</Notice>}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={lines.length === 0 || zones.length === 0}>{submitLabel}</Button>
      </div>
    </form>
  );
}
