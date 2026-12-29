import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { getPrefs } from '@/lib/prefs-server';

export const metadata: Metadata = { title: 'FAQ' };

export default async function FaqPage() {
  const { t } = await getPrefs();
  return (
    <div className="container-page max-w-3xl">
      <PageHeader title={t.faq.title} />
      <div className="divide-y divide-line py-6">
        {t.faq.items.map(([q, a]) => (
          <details key={q} className="group py-4">
            <summary className="flex list-none items-center justify-between gap-4 font-display text-lg font-bold">{q}<Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden /></summary>
            <p className="mt-3 text-muted">{a}</p>
          </details>
        ))}
      </div>
      <p className="text-sm">{t.faq.more} <Link href="/contact" className="underline">{t.faq.contact}</Link></p>
    </div>
  );
}
