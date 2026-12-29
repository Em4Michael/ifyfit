import { CURRENCIES, ENQUIRY_TOPICS, ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from '@ifyfit/shared';
import { Schema, model, type InferSchemaType } from 'mongoose';

const ref = (name: string) => ({ type: Schema.Types.ObjectId, ref: name });
const str = { type: String, required: true } as const;
const optional = { type: String, default: '' } as const;
const int = { type: Number, required: true, min: 0 } as const;
const money = { gbp: { type: Number, default: 0, min: 0 }, ngn: { type: Number, default: 0, min: 0 } };
const bank = { bankName: optional, accountName: optional, accountNumber: optional, extra: optional };

const userSchema = new Schema(
  {
    name: str,
    email: { ...str, unique: true },
    phone: optional,
    passwordHash: { ...str, select: false },
    role: { type: String, enum: ['customer', 'admin'] as const, default: 'customer' },
  },
  { timestamps: true },
);

const sessionSchema = new Schema({
  userId: { ...ref('User'), required: true, index: true },
  tokenHash: { ...str, unique: true },
  family: { ...str, index: true },
  usedAt: Date,
  expiresAt: { type: Date, required: true, expires: 0 },
});

const categorySchema = new Schema({
  name: str,
  slug: { ...str, unique: true },
  description: optional,
  imageUrl: optional,
  position: { type: Number, default: 0 },
});

const productSchema = new Schema(
  {
    name: str,
    slug: { ...str, unique: true },
    summary: str,
    description: str,
    categoryId: { ...ref('Category'), required: true },
    italian: { name: optional, summary: optional, description: optional },
    price: money,
    compareAt: money,
    images: [String],
    variants: [{ size: str, colour: str, stock: int }],
    material: optional,
    care: optional,
    ebayUrl: optional,
    featured: { type: Boolean, default: false },
    inGallery: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'draft', 'archived'] as const, default: 'active' },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    soldCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
productSchema.index({ status: 1, categoryId: 1, createdAt: -1 });
productSchema.index({ status: 1, 'price.gbp': 1 });
productSchema.index({ status: 1, 'price.ngn': 1 });

const orderSchema = new Schema(
  {
    number: { ...str, unique: true },
    idempotencyKey: { ...str, unique: true },
    userId: { ...ref('User'), index: true },
    customer: { name: str, email: str, phone: str },
    delivery: { zoneId: str, zoneName: str, address: str, city: str, postcode: optional, country: str, note: optional },
    currency: { type: String, enum: CURRENCIES, required: true },
    items: [
      {
        _id: false,
        productId: { ...ref('Product'), required: true },
        variantId: { type: Schema.Types.ObjectId, required: true },
        name: str,
        slug: str,
        size: str,
        colour: str,
        image: optional,
        price: int,
        quantity: int,
      },
    ],
    subtotal: int,
    deliveryFee: int,
    total: int,
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: 'unpaid' },
    paymentReference: optional,
    paidAt: Date,
    status: { type: String, enum: ORDER_STATUSES, default: 'pending' },
    channel: { type: String, enum: ['web', 'admin'] as const, default: 'web' },
    history: [{ _id: false, status: { type: String, enum: ORDER_STATUSES, required: true }, note: optional, at: { type: Date, default: Date.now } }],
    reservedUntil: { type: Date, default: null },
  },
  { timestamps: true },
);
orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, paymentStatus: 1, reservedUntil: 1 });
orderSchema.index({ paidAt: 1 });

const reviewSchema = new Schema(
  {
    productId: { ...ref('Product'), required: true },
    orderId: { ...ref('Order'), required: true },
    name: str,
    rating: { type: Number, required: true, min: 1, max: 5 },
    body: str,
    status: { type: String, enum: ['pending', 'approved', 'rejected'] as const, default: 'pending' },
  },
  { timestamps: true },
);
reviewSchema.index({ productId: 1, orderId: 1 }, { unique: true });

const messageSchema = new Schema(
  { topic: { type: String, enum: ENQUIRY_TOPICS, default: 'other' }, name: str, email: str, phone: optional, message: str, read: { type: Boolean, default: false } },
  { timestamps: true },
);

const settingsSchema = new Schema({
  key: { type: String, default: 'store', unique: true },
  bank: { GBP: bank, NGN: bank },
  methods: { GBP: [{ type: String, enum: PAYMENT_METHODS }], NGN: [{ type: String, enum: PAYMENT_METHODS }] },
  zones: [{ _id: false, id: str, name: str, currency: { type: String, enum: CURRENCIES, required: true }, fee: int }],
  reservationHours: { type: Number, default: 24 },
  showAddress: { type: Boolean, default: false },
  ebayStoreUrl: optional,
  promo: { enabled: { type: Boolean, default: false }, text: optional, textIt: optional, href: optional },
  sizeGuide: [{ _id: false, size: str, chest: optional, waist: optional, hips: optional }],
});

const postSchema = new Schema(
  {
    title: str,
    slug: { ...str, unique: true },
    excerpt: str,
    body: str,
    coverUrl: optional,
    status: { type: String, enum: ['draft', 'published'] as const, default: 'draft' },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

/** One row per day and path; path "*visit" counts visits. */
const pageStatSchema = new Schema({ date: str, path: str, views: { type: Number, default: 0 } });
pageStatSchema.index({ date: 1, path: 1 }, { unique: true });

export const UserModel = model('User', userSchema);
export const SessionModel = model('Session', sessionSchema);
export const CategoryModel = model('Category', categorySchema);
export const ProductModel = model('Product', productSchema);
export const OrderModel = model('Order', orderSchema);
export const ReviewModel = model('Review', reviewSchema);
export const MessageModel = model('Message', messageSchema);
export const SettingsModel = model('Settings', settingsSchema);
export const PostModel = model('Post', postSchema);
export const PageStatModel = model('PageStat', pageStatSchema);

export type OrderDoc = InferSchemaType<typeof orderSchema> & { _id: import('mongoose').Types.ObjectId; createdAt: Date };
