export const site = {
  name: 'IfyFit Wear',
  creator: 'Nurse Ify Amanda',
  tagline: 'Comfortable, stylish work T-shirts and gym wear.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  email: 'ifybussiness86@gmail.com',
  whatsapp: [
    { label: 'WhatsApp', display: '+39 346 304 0237', number: '393463040237' },
    { label: 'WhatsApp (Nigeria)', display: '+234 916 782 2044', number: '2349167822044' },
  ],
  phone: '+2349167822044',
  phoneDisplay: '+234 916 782 2044',
  /** The full address is shown only when switched on in Admin > Settings. */
  address: '210 Wharf Road, Chelmsford, Essex CM2 6ZQ, United Kingdom',
  town: 'Chelmsford, Essex, United Kingdom',
  instagram: { handle: '@princess_chim_amanda', url: 'https://www.instagram.com/princess_chim_amanda/' },
  tiktok: { handle: '@Nurse Ify Amanda', url: 'https://www.tiktok.com/@NurseIfyAmanda' },
} as const;

export const whatsappLink = (message: string, index: 0 | 1 = 0) => `https://wa.me/${site.whatsapp[index].number}?text=${encodeURIComponent(message)}`;
export const mailtoLink = (subject: string, body: string) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
