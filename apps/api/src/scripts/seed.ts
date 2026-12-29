/**
 * npm run seed            categories, settings and the first admin
 * npm run seed -- --demo  also adds clearly labelled sample products (not in production)
 */
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db';
import { env } from '../config/env';
import { slugify } from '../lib/util';
import { CategoryModel, ProductModel, UserModel } from '../models';
import { getSettings } from '../modules/settings';

const CATEGORIES = [
  ['Work T-shirts', 'Comfortable, smart tees for long shifts and busy days.'],
  ['Gym wear', 'Activewear that moves with you.'],
] as const;

await connectDB();

for (const [position, [name, description]] of CATEGORIES.entries()) {
  await CategoryModel.updateOne({ slug: slugify(name) }, { $setOnInsert: { name, description, position } }, { upsert: true });
}
await getSettings();

const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  if (ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD needs at least 12 characters');
  const result = await UserModel.updateOne(
    { email: ADMIN_EMAIL.toLowerCase() },
    { $setOnInsert: { name: ADMIN_NAME || 'Shop admin', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'admin' } },
    { upsert: true },
  );
  console.log(result.upsertedCount ? 'Admin created' : 'That email already exists; account left unchanged');
} else {
  console.log('ADMIN_EMAIL and ADMIN_PASSWORD not set: no admin created');
}

if (process.argv.includes('--demo')) {
  if (env.NODE_ENV === 'production') throw new Error('Refusing to add sample products in production');
  const samples: [string, string, number, number, number, string[]][] = [
    ['Work T-shirts', 'Sample Shift Tee', 1499, 1_800_000, 0, ['White', 'Black', 'Pink']],
    ['Work T-shirts', 'Sample Ward Round Tee', 1699, 2_000_000, 1999, ['Black', 'White']],
    ['Gym wear', 'Sample Lift Leggings', 2499, 3_000_000, 0, ['Black', 'Pink']],
    ['Gym wear', 'Sample Motion Sports Top', 1999, 2_400_000, 2499, ['Pink', 'Black']],
  ];
  for (const [category, name, gbp, ngn, wasGbp, colours] of samples) {
    const found = await CategoryModel.findOne({ slug: slugify(category) });
    await ProductModel.updateOne(
      { slug: slugify(name) },
      {
        $setOnInsert: {
          name,
          categoryId: found!._id,
          price: { gbp, ngn },
          compareAt: { gbp: wasGbp, ngn: wasGbp ? Math.round(ngn * 1.2) : 0 },
          summary: 'A sample listing to preview the layout. Replace it with a real product.',
          description: 'This is sample content. Delete it from the admin area before opening the shop.',
          variants: colours.flatMap((colour) => ['S', 'M', 'L', 'XL'].map((size) => ({ size, colour, stock: 8 }))),
          featured: true,
          inGallery: true,
        },
      },
      { upsert: true },
    );
  }
  console.log('Sample products added');
}
await disconnectDB();
