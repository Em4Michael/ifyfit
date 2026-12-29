'use client';
import { CURRENCIES, PAYMENT_LABELS, PAYMENT_METHODS, toMinor, type StoreSettings } from '@ifyfit/shared';
import { Trash2 } from 'lucide-react';
import { AdminHeader } from '@/components/features/admin-header';
import { SettingsEditor } from '@/components/features/settings-editor';
import { Button } from '@/components/ui/button';
import { Checkbox, Input } from '@/components/ui/field';

const TITLES = { GBP: 'UK and worldwide (£)', NGN: 'Nigeria (₦)' };
const BANK_FIELDS = [['bankName', 'Bank'], ['accountName', 'Account name'], ['accountNumber', 'Account number or IBAN'], ['extra', 'Sort code, SWIFT or other']] as const;
const GUIDE = ['size', 'chest', 'waist', 'hips'] as const;

export default function SettingsPage() {
  return (
    <>
      <AdminHeader title="Settings" />
      <SettingsEditor>
        {(data, set) => {
          const zone = (i: number, c: Partial<StoreSettings['zones'][number]>) => set({ ...data, zones: data.zones.map((z, x) => (x === i ? { ...z, ...c } : z)) });
          return (
            <>
              {CURRENCIES.map((currency) => (
                <fieldset key={currency} className="space-y-4 rounded-lg border border-line bg-surface p-4">
                  <legend className="px-1 font-display text-xl font-bold">{TITLES[currency]}</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {BANK_FIELDS.map(([key, label]) => (
                      <Input key={key} label={label} value={data.bank[currency][key]} onChange={(e) => set({ ...data, bank: { ...data.bank, [currency]: { ...data.bank[currency], [key]: e.target.value } } })} />
                    ))}
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">Payment methods shoppers can choose</p>
                    {PAYMENT_METHODS.map((m) => (
                      <Checkbox key={m} label={PAYMENT_LABELS[m].title} checked={data.methods[currency].includes(m)} onChange={(e) => set({ ...data, methods: { ...data.methods, [currency]: e.target.checked ? [...data.methods[currency], m] : data.methods[currency].filter((x) => x !== m) } })} />
                    ))}
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold">Delivery areas and fees</p>
                    {data.zones.map((z, i) => z.currency === currency && (
                      <div key={z.id} className="flex items-end gap-2">
                        <Input label="Area" className="flex-1" value={z.name} onChange={(e) => zone(i, { name: e.target.value })} />
                        <Input label="Fee" type="number" min={0} step="0.01" className="w-28" value={z.fee / 100} onChange={(e) => zone(i, { fee: toMinor(Number(e.target.value)) })} />
                        <Button variant="ghost" size="icon" aria-label="Remove area" onClick={() => set({ ...data, zones: data.zones.filter((_, x) => x !== i) })}><Trash2 className="size-4" /></Button>
                      </div>
                    ))}
                    <Button variant="secondary" size="sm" onClick={() => set({ ...data, zones: [...data.zones, { id: `zone-${Date.now()}`, name: '', currency, fee: 0 }] })}>Add area</Button>
                  </div>
                </fieldset>
              ))}
              <Input label="eBay store link" type="url" value={data.ebayStoreUrl} onChange={(e) => set({ ...data, ebayStoreUrl: e.target.value.trim() })} />
              <Input label="Hold unpaid orders for (hours)" type="number" min={1} max={168} className="max-w-60" value={data.reservationHours} onChange={(e) => set({ ...data, reservationHours: Number(e.target.value) })} />
              <Checkbox label="Show the full street address and map to the public" checked={data.showAddress} onChange={(e) => set({ ...data, showAddress: e.target.checked })} />
              <fieldset className="space-y-2">
                <legend className="mb-2 font-display text-xl font-bold">Size guide (cm)</legend>
                {data.sizeGuide.map((row, i) => (
                  <div key={i} className="flex items-end gap-2">
                    {GUIDE.map((key) => <Input key={key} label={key} className="min-w-0 flex-1 capitalize" value={row[key]} onChange={(e) => set({ ...data, sizeGuide: data.sizeGuide.map((r, x) => (x === i ? { ...r, [key]: e.target.value } : r)) })} />)}
                    <Button variant="ghost" size="icon" aria-label="Remove row" onClick={() => set({ ...data, sizeGuide: data.sizeGuide.filter((_, x) => x !== i) })}><Trash2 className="size-4" /></Button>
                  </div>
                ))}
                <Button variant="secondary" size="sm" onClick={() => set({ ...data, sizeGuide: [...data.sizeGuide, { size: '', chest: '', waist: '', hips: '' }] })}>Add size</Button>
              </fieldset>
            </>
          );
        }}
      </SettingsEditor>
    </>
  );
}
