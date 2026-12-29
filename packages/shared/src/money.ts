import type { Currency } from './constants';

/** All amounts are integers in minor units (pence or kobo). */
export interface Money { gbp: number; ngn: number }

export const priceIn = (money: Money, currency: Currency) => (currency === 'GBP' ? money.gbp : money.ngn);

export function formatMoney(minor: number, currency: Currency) {
  return new Intl.NumberFormat(currency === 'GBP' ? 'en-GB' : 'en-NG', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    ...(minor % 100 === 0 && { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
  }).format(minor / 100);
}

export const toMinor = (value: number) => Math.round(value * 100);
