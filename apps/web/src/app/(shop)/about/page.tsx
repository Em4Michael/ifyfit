import type { Metadata } from 'next';
import { PageHeader } from '@/components/shared/page-header';
import { ButtonLink } from '@/components/ui/button';
import { getPrefs } from '@/lib/prefs-server';

export const metadata: Metadata = { title: 'About' };

export default async function AboutPage() {
  const { t } = await getPrefs();
  return (
    <div className="container-page max-w-3xl">
      <PageHeader eyebrow="Nurse Ify Amanda" title={t.about.title} />
      <div className="prose-page py-10">
        {t.about.body.map((p) => <p key={p}>{p}</p>)}
        <ButtonLink href="/shop" size="lg" className="mt-6">{t.about.explore}</ButtonLink>
      </div>
    </div>
  );
}
