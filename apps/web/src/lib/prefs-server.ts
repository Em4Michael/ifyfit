import type { Currency } from '@ifyfit/shared';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { dictionaries, type Locale } from './i18n';

export const getPrefs = cache(async () => {
  const jar = await cookies();
  const locale: Locale = jar.get('locale')?.value === 'it' ? 'it' : 'en';
  const currency: Currency = jar.get('currency')?.value === 'NGN' ? 'NGN' : 'GBP';
  return { locale, currency, t: dictionaries[locale] };
});
