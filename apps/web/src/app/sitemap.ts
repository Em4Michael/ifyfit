import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { getProducts } from '@/lib/server-api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/shop', '/gallery', '/blog', '/prices', '/size-guide', '/about', '/contact', '/faq'].map((p) => ({ url: `${site.url}${p}` }));
  const products = await getProducts({ limit: '48' }).catch(() => null);
  return [...pages, ...(products?.items.map((p) => ({ url: `${site.url}/shop/${p.slug}` })) ?? [])];
}
