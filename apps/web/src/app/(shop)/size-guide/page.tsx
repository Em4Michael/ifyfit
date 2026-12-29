import type { Metadata } from 'next';
import { PageHeader } from '@/components/shared/page-header';
import { buttonStyles } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { whatsappLink } from '@/config/site';
import { getPrefs } from '@/lib/prefs-server';
import { getSettings } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Size guide' };

export default async function SizeGuidePage() {
  const [{ sizeGuide }, { t, currency }] = await Promise.all([getSettings(), getPrefs()]);
  return (
    <div className="container-page max-w-3xl">
      <PageHeader title={t.sizeGuide.title}>{sizeGuide.length > 0 && t.sizeGuide.intro}</PageHeader>
      <div className="py-8">
        {sizeGuide.length === 0 ? (
          <EmptyState title={t.sizeGuide.empty} action={<a className={buttonStyles()} href={whatsappLink('Hello, can you help me choose a size?', currency === 'NGN' ? 1 : 0)} target="_blank" rel="noreferrer">WhatsApp</a>}>{t.sizeGuide.emptyHint}</EmptyState>
        ) : (
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b-2 border-fg"><th className="py-2">{t.sizeGuide.size}</th><th>{t.sizeGuide.chest}</th><th>{t.sizeGuide.waist}</th><th>{t.sizeGuide.hips}</th></tr></thead>
            <tbody>{sizeGuide.map((r) => <tr key={r.size} className="border-b border-line"><th className="py-3">{r.size}</th><td>{r.chest}</td><td>{r.waist}</td><td>{r.hips}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
