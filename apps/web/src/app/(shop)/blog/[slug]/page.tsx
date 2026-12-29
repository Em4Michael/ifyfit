import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductImage } from '@/components/shared/product-image';
import { getPrefs } from '@/lib/prefs-server';
import { getPost } from '@/lib/server-api';
import { formatDate } from '@/lib/utils';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function ArticlePage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const { t } = await getPrefs();
  return (
    <article className="container-page max-w-3xl pt-10">
      <Link href="/blog" className="text-sm underline">{t.blog.back}</Link>
      <h1 className="mt-5 text-4xl sm:text-5xl">{post.title}</h1>
      <p className="mt-3 text-sm text-muted">{post.publishedAt && formatDate(post.publishedAt)}</p>
      {post.coverUrl && <ProductImage src={post.coverUrl} alt={post.title} sizes="(min-width: 768px) 768px, 100vw" className="mt-8 aspect-3/2 rounded-lg" />}
      {/* Plain text only: blank lines separate paragraphs, so no markup can be injected. */}
      <div className="mt-8 space-y-5 text-lg leading-relaxed">
        {post.body.split(/\n\s*\n/).map((paragraph, i) => <p key={i} className="whitespace-pre-line">{paragraph}</p>)}
      </div>
    </article>
  );
}
