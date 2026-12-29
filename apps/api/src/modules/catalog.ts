import { compareSizes } from '@ifyfit/shared';
import { categorySchema, productQuerySchema, productSchema, type Category, type Product, type ProductSort } from '@ifyfit/shared';
import { createHash } from 'node:crypto';
import { Router } from 'express';
import type { Types } from 'mongoose';
import { env } from '../config/env';
import { AppError, notFound } from '../lib/errors';
import { assertId, escapeRegex, parse, slugify } from '../lib/util';
import { CategoryModel, ProductModel } from '../models';

export const catalogRouter = Router();
export const adminCatalogRouter = Router();

interface CategoryRecord { _id: unknown; name: string; slug: string; description: string; imageUrl: string; position: number }
const toCategory = (c: CategoryRecord): Category => ({
  id: String(c._id), name: c.name, slug: c.slug, description: c.description, imageUrl: c.imageUrl, position: c.position,
});

interface ProductRecord extends Omit<Product, 'id' | 'category' | 'variants'> {
  _id: unknown;
  categoryId: { _id: Types.ObjectId; name: string; slug: string } | null;
  variants: { _id: unknown; size: string; colour: string; stock: number }[];
}
const toProduct = (p: ProductRecord): Product => ({
  id: String(p._id),
  name: p.name,
  slug: p.slug,
  summary: p.summary,
  description: p.description,
  category: p.categoryId
    ? { id: String(p.categoryId._id), name: p.categoryId.name, slug: p.categoryId.slug }
    : { id: '', name: 'Uncategorised', slug: '' },
  italian: { name: p.italian?.name ?? '', summary: p.italian?.summary ?? '', description: p.italian?.description ?? '' },
  price: { gbp: p.price.gbp, ngn: p.price.ngn },
  compareAt: { gbp: p.compareAt?.gbp ?? 0, ngn: p.compareAt?.ngn ?? 0 },
  images: p.images,
  variants: p.variants.map((v) => ({ id: String(v._id), size: v.size, colour: v.colour, stock: v.stock })),
  material: p.material,
  care: p.care,
  ebayUrl: p.ebayUrl,
  featured: p.featured,
  inGallery: p.inGallery,
  status: p.status,
  ratingAverage: p.ratingAverage,
  ratingCount: p.ratingCount,
});

function sortFor(sort: ProductSort, key: string): Record<string, 1 | -1> {
  return {
    newest: { createdAt: -1 as const },
    price_asc: { [key]: 1 as const },
    price_desc: { [key]: -1 as const },
    popular: { soldCount: -1 as const, views: -1 as const },
    rating: { ratingAverage: -1 as const, ratingCount: -1 as const },
  }[sort];
}

async function listProducts(rawQuery: unknown, includeHidden: boolean) {
  const q = parse(productQuerySchema, rawQuery);
  const filter: Record<string, unknown> = includeHidden ? {} : { status: 'active' };
  if (q.q) {
    const rx = new RegExp(escapeRegex(q.q), 'i');
    filter.$or = [{ name: rx }, { summary: rx }];
  }
  if (q.category) {
    const category = await CategoryModel.findOne({ slug: q.category }).select('_id').lean();
    filter.categoryId = category?._id ?? null;
  }
  if (q.size || q.colour || q.inStock) {
    filter.variants = { $elemMatch: { ...(q.size && { size: q.size }), ...(q.colour && { colour: q.colour }), ...(q.inStock && { stock: { $gt: 0 } }) } };
  }
  const priceKey = q.currency === 'GBP' ? 'price.gbp' : 'price.ngn';
  // The "was" price is zero unless the item is on offer.
  if (q.sale) filter[q.currency === 'GBP' ? 'compareAt.gbp' : 'compareAt.ngn'] = { $gt: 0 };
  if (q.min !== undefined || q.max !== undefined) {
    filter[priceKey] = {
      ...(q.min !== undefined && { $gte: Math.round(q.min * 100) }),
      ...(q.max !== undefined && { $lte: Math.round(q.max * 100) }),
    };
  }
  if (q.featured) filter.featured = true;
  if (q.gallery) filter.inGallery = true;

  const [items, total] = await Promise.all([
    ProductModel.find(filter)
      .sort({ ...sortFor(q.sort, priceKey), _id: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .populate('categoryId', 'name slug')
      .lean(),
    ProductModel.countDocuments(filter),
  ]);
  return { items: (items as unknown as ProductRecord[]).map(toProduct), total, page: q.page, pages: Math.max(1, Math.ceil(total / q.limit)) };
}

catalogRouter.get('/categories', async (_req, res) => {
  const categories = await CategoryModel.find().sort({ position: 1, name: 1 }).lean();
  res.json(categories.map(toCategory));
});

catalogRouter.get('/products', async (req, res) => {
  res.json(await listProducts(req.query, false));
});

catalogRouter.get('/options', async (_req, res) => {
  const [sizes, colours] = await Promise.all([
    ProductModel.distinct('variants.size', { status: 'active' }),
    ProductModel.distinct('variants.colour', { status: 'active' }),
  ]);
  res.json({
    sizes: sizes.map(String).sort(compareSizes),
    colours: colours.map(String).sort(),
  });
});

catalogRouter.get('/products/:slug', async (req, res) => {
  const product = await ProductModel.findOne({ slug: req.params.slug, status: 'active' }).populate('categoryId', 'name slug').lean();
  if (!product) throw notFound('Product');
  res.json(toProduct(product as unknown as ProductRecord));
});

/* ---------- Admin ---------- */

async function uniqueSlug(Model: typeof ProductModel | typeof CategoryModel, name: string) {
  const base = slugify(name);
  let slug = base;
  for (let n = 2; await (Model as typeof ProductModel).exists({ slug }); n++) slug = `${base}-${n}`;
  return slug;
}

adminCatalogRouter.post('/categories', async (req, res) => {
  const data = parse(categorySchema, req.body);
  const category = await CategoryModel.create({ ...data, slug: await uniqueSlug(CategoryModel, data.name) });
  res.status(201).json(toCategory(category));
});

adminCatalogRouter.put('/categories/:id', async (req, res) => {
  const data = parse(categorySchema, req.body);
  const category = await CategoryModel.findByIdAndUpdate(assertId(req.params.id, 'Category'), data, { returnDocument: 'after' });
  if (!category) throw notFound('Category');
  res.json(toCategory(category));
});

adminCatalogRouter.delete('/categories/:id', async (req, res) => {
  const id = assertId(req.params.id, 'Category');
  if (await ProductModel.exists({ categoryId: id })) throw new AppError(409, 'Move or delete the products in this category first');
  await CategoryModel.findByIdAndDelete(id);
  res.status(204).end();
});

adminCatalogRouter.get('/products', async (req, res) => {
  res.json(await listProducts(req.query, true));
});

adminCatalogRouter.get('/products/:id', async (req, res) => {
  const product = await ProductModel.findById(assertId(req.params.id, 'Product')).populate('categoryId', 'name slug').lean();
  if (!product) throw notFound('Product');
  res.json(toProduct(product as unknown as ProductRecord));
});

const withVariantIds = (variants: { id?: string; size: string; colour: string; stock: number }[]) =>
  variants.map(({ id, ...v }) => ({ ...v, ...(id && { _id: id }) }));

adminCatalogRouter.post('/products', async (req, res) => {
  const data = parse(productSchema, req.body);
  if (!(await CategoryModel.exists({ _id: data.categoryId }))) throw new AppError(400, 'Choose a category');
  const product = await ProductModel.create({
    ...data,
    variants: withVariantIds(data.variants),
    slug: await uniqueSlug(ProductModel, data.name),
  });
  res.status(201).json({ id: String(product._id) });
});

adminCatalogRouter.put('/products/:id', async (req, res) => {
  const data = parse(productSchema, req.body);
  const product = await ProductModel.findById(assertId(req.params.id, 'Product'));
  if (!product) throw notFound('Product');
  product.set({ ...data, variants: withVariantIds(data.variants) });
  await product.save();
  res.json({ id: String(product._id) });
});

/** Archive, not delete: past orders and reviews still point at the product. */
adminCatalogRouter.delete('/products/:id', async (req, res) => {
  const product = await ProductModel.findByIdAndUpdate(assertId(req.params.id, 'Product'), { status: 'archived' });
  if (!product) throw notFound('Product');
  res.status(204).end();
});

/** Signs a direct browser upload so image bytes never pass through this server. */
adminCatalogRouter.post('/uploads/signature', (_req, res) => {
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = env;
  if (!cloudName || !apiKey || !secret) throw new AppError(503, 'Image uploads are not set up yet. Paste an image link instead.');
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'ifyfit';
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
  res.json({ cloudName, apiKey, timestamp, folder, signature });
});
