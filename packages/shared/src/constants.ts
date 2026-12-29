export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['bank_transfer', 'whatsapp', 'email_invoice', 'cash_on_delivery', 'reserve'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ['unpaid', 'reported', 'paid', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_LABELS: Record<PaymentMethod, { title: string; hint: string }> = {
  bank_transfer: { title: 'Bank transfer', hint: 'Transfer to our account, then tell us it has been sent.' },
  whatsapp: { title: 'Arrange on WhatsApp', hint: 'Send us your order and we agree payment in chat.' },
  email_invoice: { title: 'Email invoice', hint: 'We email you the payment details.' },
  cash_on_delivery: { title: 'Pay on delivery', hint: 'Pay in cash or in person when your order arrives.' },
  reserve: { title: 'Reserve now, pay later', hint: 'We hold your items while you arrange payment.' },
};

const NEXT_STATUS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export const nextStatuses = (status: OrderStatus) => NEXT_STATUS[status];
export const canTransition = (from: OrderStatus, to: OrderStatus) => NEXT_STATUS[from].includes(to);

export function statusLabel(status: OrderStatus, method?: PaymentMethod): string {
  if (status === 'confirmed') return method === 'cash_on_delivery' ? 'Order confirmed' : 'Payment confirmed';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export const PRODUCT_SORTS = ['newest', 'price_asc', 'price_desc', 'popular', 'rating'] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

/** UK shoppers and everyone outside Nigeria pay in GBP. */
export const CURRENCIES = ['GBP', 'NGN'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const ENQUIRY_TOPICS = ['sizes', 'colours', 'availability', 'delivery', 'returns', 'other'] as const;
export type EnquiryTopic = (typeof ENQUIRY_TOPICS)[number];

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const rank = (size: string) => SIZE_ORDER.indexOf(size.toUpperCase()) + 1 || 99;
/** Clothing order (S, M, L), then numbers. */
export const compareSizes = (a: string, b: string) => rank(a) - rank(b) || a.localeCompare(b, undefined, { numeric: true });
