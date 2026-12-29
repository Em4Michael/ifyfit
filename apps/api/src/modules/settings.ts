import { settingsSchema, type StoreSettings } from '@ifyfit/shared';
import { Router } from 'express';
import { parse } from '../lib/util';
import { SettingsModel } from '../models';

const noBank = { bankName: '', accountName: '', accountNumber: '', extra: '' };

/** Delivery fees are placeholders for the owner to replace. Pay on delivery is off until switched on. */
export const DEFAULT_SETTINGS: StoreSettings = {
  bank: { GBP: noBank, NGN: noBank },
  methods: { GBP: ['bank_transfer', 'whatsapp', 'email_invoice'], NGN: ['bank_transfer', 'whatsapp', 'email_invoice'] },
  zones: [
    { id: 'uk', name: 'United Kingdom', currency: 'GBP', fee: 399 },
    { id: 'europe', name: 'Europe', currency: 'GBP', fee: 1299 },
    { id: 'worldwide', name: 'Rest of the world', currency: 'GBP', fee: 1999 },
    { id: 'lagos', name: 'Lagos', currency: 'NGN', fee: 300_000 },
    { id: 'nigeria', name: 'Elsewhere in Nigeria', currency: 'NGN', fee: 600_000 },
  ],
  reservationHours: 24,
  showAddress: false,
  ebayStoreUrl: '',
  promo: { enabled: false, text: '', textIt: '', href: '/shop?sale=1' },
  sizeGuide: [],
};

export async function getSettings(): Promise<StoreSettings> {
  const doc = await SettingsModel.findOneAndUpdate(
    { key: 'store' },
    { $setOnInsert: DEFAULT_SETTINGS },
    { upsert: true, returnDocument: 'after' },
  ).lean();
  // Parsing drops database fields and guarantees the shape the website expects.
  return settingsSchema.parse(doc);
}

export const settingsRouter = Router();
settingsRouter.get('/settings', async (_req, res) => {
  res.json(await getSettings());
});

export const adminSettingsRouter = Router();
adminSettingsRouter.put('/settings', async (req, res) => {
  const data = parse(settingsSchema, req.body);
  await SettingsModel.updateOne({ key: 'store' }, data, { upsert: true });
  res.json(data);
});
