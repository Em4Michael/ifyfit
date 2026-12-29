import { AtSign, Mail, MapPin, MessageCircle, Music2, Phone, ShoppingBasket } from 'lucide-react';
import Link from 'next/link';
import type { StoreSettings } from '@ifyfit/shared';
import { Logo } from '@/components/shared/logo';
import { legalPages } from '@/config/legal';
import { site, whatsappLink } from '@/config/site';
import { getPrefs } from '@/lib/prefs-server';

export async function Footer({ settings }: { settings: StoreSettings | null }) {
  const { t } = await getPrefs();
  const hello = `Hello ${site.name}`;
  const contact = [
    { href: whatsappLink(hello, 0), icon: MessageCircle, label: `WhatsApp ${site.whatsapp[0].display}`, out: 'whatsapp' },
    { href: whatsappLink(hello, 1), icon: MessageCircle, label: `WhatsApp ${site.whatsapp[1].display}`, out: 'whatsapp' },
    { href: `tel:${site.phone}`, icon: Phone, label: site.phoneDisplay },
    { href: `mailto:${site.email}`, icon: Mail, label: site.email },
    { href: site.tiktok.url, icon: Music2, label: `TikTok: ${site.tiktok.handle}`, out: 'tiktok' },
    { href: site.instagram.url, icon: AtSign, label: `Instagram: ${site.instagram.handle}`, out: 'instagram' },
    ...(settings?.ebayStoreUrl ? [{ href: settings.ebayStoreUrl, icon: ShoppingBasket, label: t.home.ebay, out: 'ebay' }] : []),
  ];
  const pages = [['/shop', t.nav.shop], ['/prices', t.nav.prices], ['/size-guide', t.nav.sizeGuide], ['/faq', t.nav.faq], ['/blog', t.nav.blog], ['/track', t.nav.track]];

  return (
    <footer className="mt-24 bg-[#111012] text-[#f6f3f5]">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div>
          <Logo className="h-9 w-auto" />
          <p className="mt-3 max-w-xs text-sm text-[#b3acb2]">{site.tagline}</p>
          <p className="mt-5 flex max-w-xs gap-2 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />{settings?.showAddress ? site.address : site.town}
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2.5 text-sm">
          {pages.map(([href, label]) => <Link key={href} href={href!} className="hover:underline">{label}</Link>)}
        </nav>
        <nav aria-label={t.footer.policies} className="flex flex-col gap-2.5 text-sm">
          <p className="font-semibold text-gold">{t.footer.policies}</p>
          {Object.entries(legalPages).map(([slug, page]) => <Link key={slug} href={`/legal/${slug}`} className="hover:underline">{page.title}</Link>)}
          {t.footer.englishOnly && <p className="text-xs text-[#b3acb2]">{t.footer.englishOnly}</p>}
        </nav>
        <ul className="space-y-3 text-sm">
          {contact.map(({ href, icon: Icon, label, out }) => (
            <li key={label}>
              <a href={href} data-out={out} className="flex items-center gap-2.5 break-all hover:underline" {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
                <Icon className="size-4 shrink-0 text-gold" aria-hidden />{label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
