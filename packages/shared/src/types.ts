import type { Currency, EnquiryTopic, OrderStatus, PaymentMethod, PaymentStatus } from './constants';
import type { Money } from './money';
import type { SettingsInput } from './schemas';

export interface User { id: string; name: string; email: string; phone: string; role: 'customer' | 'admin' }
export interface Category { id: string; name: string; slug: string; description: string; imageUrl: string; position: number }
export interface Variant { id: string; size: string; colour: string; stock: number }
export interface Post { id: string; title: string; slug: string; excerpt: string; body: string; coverUrl: string; status: 'draft' | 'published'; publishedAt: string | null }

export interface Product {
  id: string;
  name: string;
  slug: string;
  summary: string;
  description: string;
  category: { id: string; name: string; slug: string };
  italian: { name: string; summary: string; description: string };
  price: Money;
  compareAt: Money;
  images: string[];
  variants: Variant[];
  material: string;
  care: string;
  ebayUrl: string;
  featured: boolean;
  inGallery: boolean;
  status: 'active' | 'draft' | 'archived';
  ratingAverage: number;
  ratingCount: number;
}

export interface Paged<T> { items: T[]; total: number; page: number; pages: number }

export interface OrderItem {
  productId: string;
  variantId: string;
  name: string;
  slug: string;
  size: string;
  colour: string;
  image: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  number: string;
  customer: { name: string; email: string; phone: string };
  delivery: { zoneId: string; zoneName: string; address: string; city: string; postcode: string; country: string; note: string };
  currency: Currency;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  status: OrderStatus;
  channel: 'web' | 'admin';
  history: { status: OrderStatus; note: string; at: string }[];
  reservedUntil: string | null;
  createdAt: string;
}

export interface Review { id: string; name: string; rating: number; body: string; status: 'pending' | 'approved' | 'rejected'; productName?: string; createdAt: string }
export interface ContactMessage { id: string; topic: EnquiryTopic; name: string; email: string; phone: string; message: string; read: boolean; createdAt: string }
export type StoreSettings = SettingsInput;

export interface Analytics {
  days: number;
  currency: Currency;
  revenue: number;
  previousRevenue: number;
  orders: number;
  previousOrders: number;
  averageOrder: number;
  visits: number;
  conversionRate: number | null;
  messages: number;
  awaitingAction: number;
  series: { date: string; revenue: number; orders: number }[];
  byStatus: { status: OrderStatus; count: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  mostViewed: { name: string; views: number }[];
  topPages: { path: string; views: number }[];
  linkClicks: { name: string; clicks: number }[];
  lowStock: { id: string; name: string; size: string; colour: string; stock: number }[];
}
