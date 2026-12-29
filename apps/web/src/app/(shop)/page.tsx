import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ProductGrid } from '@/components/shared/product-card';
import { ProductImage } from '@/components/shared/product-image';
import { Reveal } from '@/components/shared/reveal';
import { ButtonLink, buttonStyles } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';
import { site } from '@/config/site';
import { getPrefs } from '@/lib/prefs-server';
import { getCategories, getProducts, getSettings } from '@/lib/server-api';

export default async function HomePage() {
  const { t, currency } = await getPrefs();
  const [categories, latest, offers, settings] = await Promise.all([
    getCategories(), getProducts({ limit: '8', currency }), getProducts({ sale: '1', limit: '4', currency }), getSettings(),
  ]);
  const hero = latest.items.find((p) => p.featured) ?? latest.items[0];
  const second = latest.items.find((p) => p.id !== hero?.id && p.featured);

  return (
    <>
      <section className="container-page grid items-center gap-10 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
        <Reveal>
          <p className="eyebrow mb-5">{t.home.eyebrow}</p>
          <h1 className="text-5xl leading-[0.95] sm:text-6xl xl:text-7xl">{t.home.title} <span className="block text-accent">{t.home.titleAccent}</span></h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{t.home.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop" size="lg">{t.home.shopNow} <ArrowRight className="size-4" /></ButtonLink>
            {settings.ebayStoreUrl && <a data-out="ebay" className={buttonStyles({ variant: 'secondary', size: 'lg' })} href={settings.ebayStoreUrl} target="_blank" rel="noreferrer">{t.home.ebay}</a>}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-2 gap-4">
          <ProductImage src={hero?.images[0]} alt={hero?.name ?? site.name} className="aspect-3/5 rounded-lg" priority sizes="(min-width: 1024px) 22vw, 50vw" />
          <ProductImage src={second?.images[0]} alt={second?.name ?? site.name} className="mt-10 aspect-3/5 rounded-lg" priority sizes="(min-width: 1024px) 22vw, 50vw" />
        </Reveal>
      </section>

      <section aria-labelledby="categories" className="container-page">
        <h2 id="categories" className="sr-only">{t.home.categories}</h2>
        <ul className="grid gap-4 sm:grid-cols-2">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/shop?category=${c.slug}`} className="group flex min-h-40 flex-col justify-end rounded-lg bg-[#111012] p-6 text-white">
                <span className="mb-3 h-1 w-12 bg-gold transition-all duration-300 group-hover:w-24" />
                <span className="font-display text-3xl font-extrabold">{c.name}</span>
                <span className="mt-1 text-sm text-white/70">{c.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="new" className="container-page py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="new" className="text-3xl sm:text-4xl">{t.home.newIn}</h2>
          <Link href="/shop" className="text-sm font-bold underline decoration-accent decoration-2 underline-offset-8">{t.common.viewAll}</Link>
        </div>
        {latest.items.length ? <ProductGrid products={latest.items} /> : <EmptyState title={t.home.empty}>{t.home.emptyHint}</EmptyState>}
      </section>

      {offers.items.length > 0 && (
        <section aria-labelledby="offers" className="bg-tint py-16 [&_.bg-tint]:bg-surface">
          <div className="container-page">
            <h2 id="offers" className="mb-8 text-3xl sm:text-4xl">{t.home.offers}</h2>
            <ProductGrid products={offers.items} />
          </div>
        </section>
      )}

      <section className="container-page pt-20 text-center">
        <h2 className="text-3xl sm:text-4xl">{t.home.follow}</h2>
        <p className="mt-2 text-muted">{t.home.followHint}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a data-out="tiktok" href={site.tiktok.url} target="_blank" rel="noreferrer" className={buttonStyles()}>TikTok</a>
          <a data-out="instagram" href={site.instagram.url} target="_blank" rel="noreferrer" className={buttonStyles({ variant: 'secondary' })}>Instagram</a>
        </div>
      </section>
    </>
  );
}
