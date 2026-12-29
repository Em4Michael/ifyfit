'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { ENQUIRY_TOPICS, contactSchema } from '@ifyfit/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/field';
import { Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { usePrefs } from '@/lib/prefs';

export function ContactForm() {
  const { t } = usePrefs();
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.input<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: 'sizes', name: '', email: '', phone: '', message: '', website: '' },
  });
  const submit = handleSubmit(async (values) => {
    try {
      await api('/contact', { method: 'POST', body: values });
      setResult({ ok: true, message: t.contact.sent });
      reset();
    } catch (e) {
      setResult({ ok: false, message: (e as ApiError).message });
    }
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Select label={t.contact.topic} className="sm:col-span-2" {...register('topic')}>
        {ENQUIRY_TOPICS.map((topic) => <option key={topic} value={topic}>{t.contact.topics[topic]}</option>)}
      </Select>
      <Input label={t.checkout.name} autoComplete="name" className="sm:col-span-2" error={errors.name?.message} {...register('name')} />
      <Input label={t.checkout.email} type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Input label={t.contact.phoneOptional} type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register('website')} />
      <Textarea label={t.contact.message} className="sm:col-span-2" error={errors.message?.message} {...register('message')} />
      {result && <div className="sm:col-span-2"><Notice tone={result.ok ? 'success' : 'error'}>{result.message}</Notice></div>}
      <Button type="submit" size="lg" loading={isSubmitting} className="justify-self-start">{t.contact.send}</Button>
    </form>
  );
}
