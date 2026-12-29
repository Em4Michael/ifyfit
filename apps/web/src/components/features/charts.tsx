'use client';
import { formatMoney, type Analytics, type Currency } from '@ifyfit/shared';
import { useState } from 'react';
import { cn, formatDate } from '@/lib/utils';

const compact = new Intl.NumberFormat('en-GB', { notation: 'compact', maximumFractionDigits: 1 });

/** Rounds the axis top to 1, 2 or 5 times a power of ten. */
function niceMax(value: number) {
  if (value <= 0) return 10_000;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((m) => m * power).find((m) => m >= value)!;
}

export function RevenueChart({ series, currency }: { series: Analytics['series']; currency: Currency }) {
  const symbol = currency === 'GBP' ? '£' : '₦';
  const money = (n: number) => formatMoney(n, currency);
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...series.map((d) => d.revenue)));
  const point = active === null ? null : series[active];

  return (
    <figure>
      <p className="h-6 text-sm tabular-nums" aria-live="polite">
        {point ? (
          <><strong>{money(point.revenue)}</strong> <span className="text-muted">{formatDate(point.date)}, {point.orders} paid {point.orders === 1 ? 'order' : 'orders'}</span></>
        ) : (
          <span className="text-muted">Point at a day for detail</span>
        )}
      </p>
      <div className="mt-3 grid grid-cols-[3rem_1fr] gap-2">
        <div className="flex h-56 flex-col justify-between text-right text-xs text-muted tabular-nums">
          {[1, 0.5, 0].map((t) => <span key={t} className="leading-none">{symbol}{compact.format((max * t) / 100)}</span>)}
        </div>
        <div className="relative h-56" onMouseLeave={() => setActive(null)}>
          {[0, 50, 100].map((top) => <span key={top} className="absolute inset-x-0 border-t border-line" style={{ top: `${top}%` }} />)}
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {series.map((d, i) => (
              <button key={d.date} type="button" onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} aria-label={`${formatDate(d.date)}: ${money(d.revenue)}`} className="flex h-full min-w-0 flex-1 items-end justify-center">
                <span className={cn('w-full max-w-6 rounded-t-[4px] bg-chart', active !== null && active !== i && 'opacity-45')} style={{ height: d.revenue ? `max(2px, ${(d.revenue / max) * 100}%)` : 0 }} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-2 flex justify-between pl-14 text-xs text-muted">
        <span>{series[0] && formatDate(series[0].date)}</span>
        <span>{series.at(-1) && formatDate(series.at(-1)!.date)}</span>
      </figcaption>
      <details className="mt-3 text-sm">
        <summary className="text-muted">View as a table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto">
          <table className="w-full text-left tabular-nums">
            <thead><tr className="border-b border-line"><th className="py-1">Date</th><th>Paid orders</th><th className="text-right">Revenue</th></tr></thead>
            <tbody>
              {series.filter((d) => d.orders > 0).map((d) => (
                <tr key={d.date} className="border-b border-line"><td className="py-1">{formatDate(d.date)}</td><td>{d.orders}</td><td className="text-right">{money(d.revenue)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

export function BarList({ rows, empty }: { rows: { label: string; value: number; display: string }[]; empty: string }) {
  if (rows.length === 0) return <p className="py-6 text-sm text-muted">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate">{r.label}</span><span className="font-medium tabular-nums">{r.display}</span></div>
          <div className="h-2"><div className="h-full rounded-r-[4px] bg-chart" style={{ width: `${(r.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
