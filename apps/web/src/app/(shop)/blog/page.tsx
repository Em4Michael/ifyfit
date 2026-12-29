import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { ProductImage } from '@/components/shared/product-image';
import { EmptyState } from '@/components/ui/feedback';
import { getPrefs } from '@/lib/prefs-server';
import { getPosts } from '@/lib/server-api';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Blog' };

export default async function BlogPage() {
  const [posts, { t }] = await Promise.all([getPosts(), getPrefs()]);
  return (
    <div className="container-page">
      <PageHeader title={t.blog.title} />
      <div className="py-8">
        {posts.length === 0 ? <EmptyState title={t.blog.empty}>{t.blog.emptyHint}</EmptyState> : (
          <ul className="grid gap-8 md:grid-cols-3">
            {posts.map((p) => (
              <li key={p.id}>
                <Link href={`/blog/${p.slug}`} className="group block">
                  <ProductImage src={p.coverUrl} alt={p.title} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-3/2 rounded-lg" />
                  <p className="mt-3 text-xs text-muted">{p.publishedAt && formatDate(p.publishedAt)}</p>
                  <h2 className="mt-1 text-xl group-hover:underline">{p.title}</h2>
                  <p className="mt-2 text-sm text-muted">{p.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
