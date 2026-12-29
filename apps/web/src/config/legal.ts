import { site } from './site';

/** Draft wording for the owner to review. Terms are taken from the requirements document. */
export const legalPages: Record<string, { title: string; sections: [string, string][] }> = {
  terms: {
    title: 'Terms & Conditions',
    sections: [
      ['Welcome to IfyFit Wear', 'By using our website or placing an order, you agree to these Terms & Conditions.'],
      ['Products and prices', 'We aim to provide accurate product descriptions, images and prices. However, product availability, prices and information may change without notice.'],
      ['Your details', 'Customers are responsible for providing accurate information when placing an order.'],
      ['Changes', 'We reserve the right to update these terms when necessary.'],
      ['Questions', `If you have any questions about our Terms & Conditions, please contact us at ${site.email}.`],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['What we collect', 'Your name, email, phone number and delivery address, used to handle your order or answer your enquiry.'],
      ['What we count', 'We count page views, visits and clicks to eBay and social media without identifying you.'],
      ['Who sees it', 'Only IfyFit Wear and the services that host this website, send email and deliver your order. We do not sell your information.'],
      ['Your rights', `Email ${site.email} to see, correct or delete your information, or to object to how we use it.`],
    ],
  },
  returns: {
    title: 'Returns & Refunds',
    sections: [
      ['Cancelling an online order (UK customers)', 'You can cancel up to 14 days after your order is delivered, without giving a reason. You then have 14 days to send the items back.'],
      ['Refunds', 'We refund within 14 days of receiving the items back, including the cost of standard delivery. We may reduce the refund if an item has been used or damaged.'],
      ['Faulty or wrong items', 'Contact us if an item is faulty or not what you ordered. Your legal rights are not affected by this policy.'],
      ['How to return', `Email ${site.email} with your order number before sending anything. We will confirm the return address and who pays return postage.`],
      ['Outside the UK', 'Contact us about returns and exchanges. Any rights you have under your local law still apply.'],
    ],
  },
  shipping: {
    title: 'Shipping & Delivery',
    sections: [
      ['Where we deliver', 'The United Kingdom, Nigeria and worldwide. Available areas and costs are shown at checkout.'],
      ['When', 'We will tell you when your order has been sent. Unless we agree otherwise, UK orders arrive within 30 days.'],
      ['Customs', 'Orders sent abroad may be subject to import duties or taxes charged by your country.'],
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    sections: [
      ['Our cookies', 'We use cookies only to keep you signed in and to remember your language and currency. Your shopping bag is saved in your browser.'],
      ['No advertising cookies', 'We do not use advertising or tracking cookies.'],
      ['Other services', 'If a map is shown on our contact page, it comes from Google, which may set its own cookies.'],
    ],
  },
  payments: {
    title: 'Payment & Ordering Terms',
    sections: [
      ['Placing an order', 'An order is accepted when we confirm it. If an item is unavailable we will tell you and refund anything you paid for it.'],
      ['How to pay', 'The methods available to you are shown at checkout. Online card payments are coming soon.'],
      ['Unpaid orders', 'Items are held for a limited time. Unpaid orders, other than pay on delivery, may be cancelled.'],
      ['Currency', 'Orders delivered in Nigeria are priced in Naira. All other orders are priced in pounds sterling.'],
    ],
  },
};
