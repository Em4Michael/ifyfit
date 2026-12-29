'use client';
import { formatMoney, priceIn, type Currency, type Money } from '@ifyfit/shared';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { dictionaries, type Dictionary, type Locale } from './i18n';

interface Prefs {
  locale: Locale;
  currency: Currency;
  t: Dictionary;
  price: (money: Money) => string;
  setPreference: (name: 'locale' | 'currency', value: string) => void;
}
const Context = createContext<Prefs | null>(null);

/** The server reads the same cookies, so changing one re-renders the page in the new language or currency. */
export function PrefsProvider({ locale, currency, children }: { locale: Locale; currency: Currency; children: ReactNode }) {
  const router = useRouter();
  const value = useMemo<Prefs>(
    () => ({
      locale,
      currency,
      t: dictionaries[locale],
      price: (money) => formatMoney(priceIn(money, currency), currency),
      setPreference: (name, next) => {
        document.cookie = `${name}=${next}; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
      },
    }),
    [locale, currency, router],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function usePrefs() {
  const value = useContext(Context);
  if (!value) throw new Error('usePrefs must be used inside PrefsProvider');
  return value;
}
