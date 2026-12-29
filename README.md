# IfyFit Wear

Work T-shirt and gym wear shop (GBP and NGN, English and Italian) with offline payment and an admin area.

| Folder | What it holds |
|---|---|
| `apps/web` | Next.js 16, Tailwind CSS 4, Framer Motion |
| `apps/api` | Express 5, Mongoose, JWT sessions |
| `packages/shared` | Validation, types and order rules used by both |

## Run it on your computer

Needs Node 22+ and MongoDB as a replica set (MongoDB Atlas already is one).

```bash
npm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Edit `apps/api/.env`:

- `MONGODB_URI`: your connection string with the database name after the host:
  `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/ifyfit?retryWrites=true&w=majority`
- `JWT_SECRET`: run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ characters; put quotes round it if it has `#`)

Then:

```bash
npm run seed -- --demo   # admin, two categories, sample products
npm run dev              # website http://localhost:3000, API port 4000
```

Sign in at `/login`, then remove `ADMIN_PASSWORD` from `.env`.
Stop LuxeAura first if it is running, because both use ports 3000 and 4000.

## Before opening

- [ ] Admin > Settings: bank details for £ and ₦, delivery fees, eBay store link, size guide.
- [ ] Replace the sample products and add real photos.
- [ ] Set `SMTP_*`. Without it no email is sent.
- [ ] Set `CLOUDINARY_*` to upload pictures (pasted image links work without it).
- [ ] Have the policies reviewed (`apps/web/src/config/legal.ts`), then remove the draft notice in
      `apps/web/src/app/(shop)/legal/[slug]/page.tsx`.
- [ ] Have an Italian speaker check `apps/web/src/lib/i18n.ts`.

## Hosting

Put the whole folder in one GitHub repository and create two services from it.

1. **Database:** MongoDB Atlas.
2. **API** (Render, Railway or a VPS): build `npm ci --include=dev && npm run build -w @ifyfit/api`,
   start `npm run start -w @ifyfit/api`, health check `/health`. Set `NODE_ENV=production`,
   `WEB_ORIGIN` (the exact website address) and the variables above.
3. **Website** (Vercel or a second Node service): set `API_URL` (the API address) and
   `NEXT_PUBLIC_SITE_URL` before building. Build `npm run build -w @ifyfit/web`, start
   `npm run start -w @ifyfit/web`.

Check the host's current terms: some free plans block email ports or forbid commercial use.
Check `TRUST_PROXY` matches the number of proxies, or visitors may share one rate limit.

## Not included

Card payments, password reset, email verification, discount codes, wishlist.
Italian covers menus, buttons, pages and product text you enter. Emails, the policies, the admin area
and some error messages are in English.
