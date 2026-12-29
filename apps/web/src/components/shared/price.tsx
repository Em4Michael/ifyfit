import { formatMoney, priceIn, type Currency, type Money } from '@ifyfit/shared';
import { cn } from '@/lib/utils';

export function Price({ price, compareAt, currency, wasLabel, className }: { price: Money; compareAt: Money; currency: Currency; wasLabel: string; className?: string }) {
  const was = priceIn(compareAt, currency);
  return (
    <span className={cn('font-bold', className)}>
      <span className={was ? 'text-accent' : undefined}>{formatMoney(priceIn(price, currency), currency)}</span>
      {was > 0 && <><span className="sr-only">, {wasLabel} </span><s className="ml-2 font-normal text-muted">{formatMoney(was, currency)}</s></>}
    </span>
  );
}
