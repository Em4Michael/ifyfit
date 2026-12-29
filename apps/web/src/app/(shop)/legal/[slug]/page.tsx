import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/shared/page-header';
import { Notice } from '@/components/ui/feedback';
import { legalPages } from '@/config/legal';

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => (Object.hasOwn(legalPages, slug) ? legalPages[slug]! : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: find((await params).slug)?.title };
}

export default async function LegalPage({ params }: Props) {
  const page = find((await params).slug);
  if (!page) notFound();
  return (
    <div className="container-page max-w-3xl">
      <PageHeader title={page.title} />
      <div className="prose-page py-8">
        <Notice>Draft wording. The shop owner should review it, ideally with a lawyer, before launch.</Notice>
        {page.sections.map(([heading, body]) => (
          <section key={heading}><h2>{heading}</h2><p>{body}</p></section>
        ))}
      </div>
    </div>
  );
}
