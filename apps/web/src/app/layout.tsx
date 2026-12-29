import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/figtree/wght.css';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/layout/providers';
import { site } from '@/config/site';
import { getPrefs } from '@/lib/prefs-server';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.tagline,
  openGraph: { siteName: site.name, type: 'website' },
};
export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#ffffff' }, { media: '(prefers-color-scheme: dark)', color: '#111012' }],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale, currency, t } = await getPrefs();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-surface focus:p-3">{t.common.skip}</a>
        <Providers locale={locale} currency={currency}>{children}</Providers>
      </body>
    </html>
  );
}
