'use client';
import Link from 'next/link';
import { AdminHeader } from '@/components/features/admin-header';
import { SettingsEditor } from '@/components/features/settings-editor';
import { Checkbox, Input } from '@/components/ui/field';

export default function PromotionsPage() {
  return (
    <>
      <AdminHeader title="Promotions" />
      <p className="mb-6 max-w-xl text-sm text-muted">The banner appears on every shop page. To discount a product, add a “was” price on <Link href="/admin/products" className="underline">the product</Link>.</p>
      <SettingsEditor>
        {(data, set) => {
          const promo = (changes: Partial<typeof data.promo>) => set({ ...data, promo: { ...data.promo, ...changes } });
          return (
            <div className="space-y-4">
              <Checkbox label="Show the banner" checked={data.promo.enabled} onChange={(e) => promo({ enabled: e.target.checked })} />
              <Input label="Message" maxLength={140} value={data.promo.text} onChange={(e) => promo({ text: e.target.value })} />
              <Input label="Message in Italian (optional)" maxLength={160} value={data.promo.textIt} onChange={(e) => promo({ textIt: e.target.value })} />
              <Input label="Links to" hint="A page on this site, such as /shop?sale=1" value={data.promo.href} onChange={(e) => promo({ href: e.target.value })} />
            </div>
          );
        }}
      </SettingsEditor>
    </>
  );
}
