'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, registerSchema, type RegisterInput } from '@ifyfit/shared';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/field';
import { Notice } from '@/components/ui/feedback';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { usePrefs } from '@/lib/prefs';

/** Accept only paths on this site, so ?next= cannot send people elsewhere. */
const safeNext = (value: string | null) => (value && /^\/(?![/\\])[\w\-/]*$/.test(value) ? value : null);

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register';
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const auth = useAuth();
  const { t, locale } = usePrefs();
  const [showPassword, setShowPassword] = useState(false);
  const toggleLabel = locale === 'it' ? (showPassword ? 'Nascondi password' : 'Mostra password') : showPassword ? 'Hide password' : 'Show password';
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(isRegister ? registerSchema : loginSchema) as unknown as Resolver<RegisterInput>,
  });

  const submit = handleSubmit(async (values) => {
    setFailure('');
    try {
      const user = await (isRegister ? auth.register(values) : auth.login(values));
      router.push(next ?? (user.role === 'admin' ? '/admin' : '/account'));
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  });

  return (
    <>
      <h1 className="mb-6 text-4xl">{isRegister ? t.auth.create : t.auth.welcome}</h1>
      <form onSubmit={submit} noValidate className="space-y-4">
        {isRegister && <Input label={t.checkout.name} autoComplete="name" error={errors.name?.message} {...register('name')} />}
        <Input label={t.checkout.email} type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        {isRegister && <Input label={t.checkout.phone} type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />}
        <div className="relative [&_input]:pr-12">
          <Input label={t.auth.password} type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} hint={isRegister ? t.auth.passwordHint : undefined} error={errors.password?.message} {...register('password')} />
          {/* Sits over the input: 20px label plus 6px gap from the top. */}
          <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={toggleLabel} className="absolute top-6.5 right-0 grid size-11 place-items-center rounded-md text-muted hover:text-fg">
            {showPassword ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
        {failure && <Notice tone="error">{failure}</Notice>}
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>{isRegister ? t.auth.createButton : t.auth.signIn}</Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        {isRegister ? t.auth.already : t.auth.newHere}{' '}
        <Link href={`${isRegister ? '/login' : '/register'}${next ? `?next=${next}` : ''}`} className="text-fg underline">{isRegister ? t.auth.signIn : t.auth.create}</Link>
        . {t.auth.or} <Link href="/shop" className="text-fg underline">{t.auth.guest}</Link>.
      </p>
    </>
  );
}