import Link from 'next/link';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { PageTracker } from '@/components/layout/page-tracker';
import { getPrefs } from '@/lib/prefs-server';
import { getSettings } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const [settings, { locale }] = await Promise.all([getSettings().catch(() => null), getPrefs()]);
  const promo = settings?.promo.enabled ? (locale === 'it' && settings.promo.textIt) || settings.promo.text : '';
  return (
    <>
      {promo && (
        <p className="bg-accent px-4 py-2 text-center text-sm font-bold text-accent-fg">
          <Link href={settings!.promo.href || '/shop'} className="hover:underline">{promo}</Link>
        </p>
      )}
      <Header />
      <main id="main" className="min-h-[70vh]">{children}</main>
      <Footer settings={settings} />
      <PageTracker />
    </>
  );
}
