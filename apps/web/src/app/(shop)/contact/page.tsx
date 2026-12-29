import type { Metadata } from 'next';
import { ContactForm } from '@/components/features/contact-form';
import { PageHeader } from '@/components/shared/page-header';
import { buttonStyles } from '@/components/ui/button';
import { site, whatsappLink } from '@/config/site';
import { getPrefs } from '@/lib/prefs-server';
import { getSettings } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Contact' };

export default async function ContactPage() {
  const [{ showAddress, ebayStoreUrl }, { t }] = await Promise.all([getSettings(), getPrefs()]);
  return (
    <div className="container-page">
      <PageHeader title={t.contact.title}>{t.contact.intro}</PageHeader>
      <div className="grid gap-12 py-10 lg:grid-cols-[1.3fr_1fr]">
        <ContactForm />
        <div className="space-y-5">
          <p className="text-sm text-muted">{t.contact.online}</p>
          <div className="flex flex-col items-start gap-3">
            {site.whatsapp.map((w, i) => <a key={w.number} data-out="whatsapp" className={buttonStyles()} href={whatsappLink(`Hello ${site.name}`, i as 0 | 1)} target="_blank" rel="noreferrer">{w.label}: {w.display}</a>)}
            <a className={buttonStyles({ variant: 'secondary' })} href={`tel:${site.phone}`}>{t.contact.call} {site.phoneDisplay}</a>
            <a className={buttonStyles({ variant: 'secondary' })} href={`mailto:${site.email}`}>{t.contact.emailUs}</a>
            {ebayStoreUrl && <a data-out="ebay" className={buttonStyles({ variant: 'secondary' })} href={ebayStoreUrl} target="_blank" rel="noreferrer">{t.home.ebay}</a>}
          </div>
          <p className="text-sm">{showAddress ? site.address : site.town}</p>
          {showAddress && <iframe title={t.contact.map} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups" className="h-72 w-full rounded-lg border border-line" src={`https://maps.google.com/maps?q=${encodeURIComponent(site.address)}&output=embed`} />}
        </div>
      </div>
    </div>
  );
}
