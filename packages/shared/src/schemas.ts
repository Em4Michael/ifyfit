import { z } from 'zod';
import { CURRENCIES, ENQUIRY_TOPICS, ORDER_STATUSES, PAYMENT_METHODS, PRODUCT_SORTS } from './constants';

const text = (label: string, max: number, min = 1) =>
  z.string().trim().min(min, `${label} is required`).max(max, `${label} is too long`);
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const phone = z.string().trim().regex(/^\+?[\d\s()-]{7,20}$/, 'Enter a valid phone number');
const email = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email'));
const webUrl = z.url({ protocol: /^https?$/, error: 'Enter a full link starting with http' }).max(500);
const minor = z.number().int().min(0).max(100_000_000_00);
const money = z.object({ gbp: minor, ngn: minor });
const short = (max: number) => z.string().trim().max(max).default('');

export const registerSchema = z.object({
  name: text('Name', 80, 2),
  email,
  phone,
  password: z.string().min(10, 'Use at least 10 characters').max(72, 'Use 72 characters or fewer'),
});
export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required').max(72) });

export const categorySchema = z.object({
  name: text('Name', 60),
  description: z.string().trim().max(240).default(''),
  imageUrl: webUrl.or(z.literal('')).default(''),
  position: z.number().int().min(0).max(999).default(0),
});

export const productSchema = z
  .object({
    name: text('Name', 120),
    summary: text('Short summary', 200),
    description: text('Full description', 4000),
    italian: z.object({ name: short(120), summary: short(200), description: short(4000) }),
    categoryId: objectId,
    price: z.object({ gbp: minor.min(1, 'Enter a GBP price'), ngn: minor.min(1, 'Enter a Naira price') }),
    /** The earlier price, shown struck through. Zero means no offer. */
    compareAt: money,
    images: z.array(webUrl).max(8, 'Up to 8 pictures'),
    variants: z
      .array(z.object({ id: objectId.optional(), size: text('Size', 20), colour: text('Colour', 30), stock: z.number().int().min(0).max(100_000) }))
      .min(1, 'Add at least one size and colour')
      .max(80)
      .refine((v) => new Set(v.map((x) => `${x.size}|${x.colour}`.toLowerCase())).size === v.length, 'Each size and colour pair can appear once'),
    material: short(200),
    care: short(300),
    ebayUrl: webUrl.or(z.literal('')).default(''),
    featured: z.boolean(),
    inGallery: z.boolean(),
    status: z.enum(['active', 'draft', 'archived']),
  })
  .refine((p) => (!p.compareAt.gbp || p.compareAt.gbp > p.price.gbp) && (!p.compareAt.ngn || p.compareAt.ngn > p.price.ngn), {
    message: 'A “was” price must be higher than the selling price',
    path: ['compareAt'],
  });

export const productQuerySchema = z.object({
  q: z.string().trim().max(60).optional(),
  category: z.string().max(80).optional(),
  size: z.string().max(30).optional(),
  min: z.coerce.number().min(0).optional(),
  max: z.coerce.number().min(0).optional(),
  inStock: z.enum(['1']).optional(),
  featured: z.enum(['1']).optional(),
  sale: z.enum(['1']).optional(),
  colour: z.string().max(30).optional(),
  currency: z.enum(CURRENCIES).default('GBP'),
  gallery: z.enum(['1']).optional(),
  sort: z.enum(PRODUCT_SORTS).default('newest'),
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
});

export const customerSchema = z.object({ name: text('Name', 80, 2), email, phone });
export const deliverySchema = z.object({
  zoneId: text('Delivery area', 40),
  address: text('Address', 200, 5),
  city: text('Town or city', 60),
  postcode: short(20),
  country: text('Country', 60),
  note: z.string().trim().max(300).default(''),
});

export const orderSchema = z.object({
  customer: customerSchema,
  delivery: deliverySchema,
  paymentMethod: z.enum(PAYMENT_METHODS),
  items: z
    .array(z.object({ productId: objectId, variantId: objectId, quantity: z.number().int().min(1).max(20) }))
    .min(1, 'Your bag is empty')
    .max(30),
  idempotencyKey: z.string().min(16).max(64),
});

export const orderLookupSchema = z.object({ number: text('Order number', 20), phone });
export const statusUpdateSchema = z.object({ status: z.enum(ORDER_STATUSES), note: z.string().trim().max(300).optional() });
export const paymentReportSchema = z.object({ reference: text('Sender name or reference', 80) });

export const reviewSchema = z.object({
  productId: objectId,
  orderNumber: text('Order number', 20),
  phone,
  rating: z.number().int().min(1, 'Choose a rating').max(5),
  body: text('Review', 1000, 10),
});

export const contactSchema = z.object({
  topic: z.enum(ENQUIRY_TOPICS).default('other'),
  name: text('Name', 80, 2),
  email,
  phone: phone.or(z.literal('')).default(''),
  message: text('Message', 2000, 10),
  /** Honeypot: people never see or fill this. */
  website: z.string().max(0).default(''),
});

const bank = z.object({
  bankName: z.string().trim().max(80),
  accountName: z.string().trim().max(80),
  accountNumber: z.string().trim().max(40),
  extra: z.string().trim().max(120),
});
const methods = z.array(z.enum(PAYMENT_METHODS)).min(1, 'Keep at least one payment method');

export const settingsSchema = z.object({
  bank: z.object({ GBP: bank, NGN: bank }),
  methods: z.object({ GBP: methods, NGN: methods }),
  zones: z.array(z.object({ id: text('Id', 40), name: text('Area', 60), currency: z.enum(CURRENCIES), fee: minor })).min(1).max(30),
  reservationHours: z.number().int().min(1).max(168),
  showAddress: z.boolean(),
  ebayStoreUrl: webUrl.or(z.literal('')),
  promo: z.object({
    enabled: z.boolean(),
    text: z.string().trim().max(140),
    textIt: z.string().trim().max(160),
    href: z.string().trim().regex(/^(\/[\w\-/?=&]*)?$/, 'Use a page on this site, such as /shop'),
  }),
  sizeGuide: z.array(z.object({ size: text('Size', 20), chest: short(20), waist: short(20), hips: short(20) })).max(20),
});

export const postSchema = z.object({
  title: text('Title', 140),
  excerpt: text('Summary', 240),
  body: text('Article', 20_000),
  coverUrl: webUrl.or(z.literal('')).default(''),
  status: z.enum(['draft', 'published']),
});

export const trackSchema = z.object({ path: z.string().regex(/^\/[\w\-/]{0,120}$/), newVisit: z.boolean() });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ProductQuery = z.infer<typeof productQuerySchema>;
export type OrderInput = z.infer<typeof orderSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type PostInput = z.infer<typeof postSchema>;
