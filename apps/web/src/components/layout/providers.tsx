'use client';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/lib/auth';
import { CartProvider } from '@/lib/cart';
import { PrefsProvider } from '@/lib/prefs';
import type { Currency } from '@ifyfit/shared';
import type { Locale } from '@/lib/i18n';

export function Providers({ children, locale, currency }: { children: ReactNode; locale: Locale; currency: Currency }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">
        <PrefsProvider locale={locale} currency={currency}>
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </PrefsProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
