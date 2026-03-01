# Render Environment Variables — Preview Plan

Use this as a checklist when setting **Environment Variables** in your Render Web Service (lilybloom-api) → **Environment** tab.

---

## Required (must set)

| Key | Where to get / example | Notes |
|-----|------------------------|--------|
| `NODE_ENV` | `production` | Fixed value |
| `PORT` | `5000` | Render sets this automatically; you can add it or leave default |
| `DATABASE_URL` | From Render PostgreSQL service | **Internal Database URL** from your DB’s **Info** tab (or linked automatically if using Blueprint) |
| `ACCESS_TOKEN_SECRET` | Generate: `openssl rand -hex 32` | JWT access token signing |
| `REFRESH_TOKEN_SECRET` | Generate: `openssl rand -hex 32` | JWT refresh token signing |
| `SESSION_SECRET` | Generate: `openssl rand -hex 32` | Server-side sessions |
| `COOKIE_SECRET` | Generate: `openssl rand -hex 32` | Cookie encryption |
| `CLIENT_URL_PROD` | `https://your-app.vercel.app` | Your Vercel frontend URL (no trailing slash) |
| `ALLOWED_ORIGINS` | `https://your-app.vercel.app` | Same as `CLIENT_URL_PROD`; comma-separated if multiple (e.g. `https://app.com,https://www.app.com`) |

---

## Optional — Payments (Khalti)

| Key | Where to get / example | Notes |
|-----|------------------------|--------|
| `KHALTI_TEST_SECRET_KEY` | Khalti sandbox: [a.khalti.com](https://a.khalti.com) | For test payments |
| `KHALTI_SECRET_KEY` | Khalti merchant dashboard (live) | For production payments |
| `KHALTI_BASE_URL` | `https://a.khalti.com/api/v2` (sandbox) or `https://khalti.com/api/v2` (live) | Optional; app may have defaults |

---

## Optional — File uploads (Cloudinary)

| Key | Where to get / example | Notes |
|-----|------------------------|--------|
| `CLOUDINARY_CLOUD_NAME` | Cloudinary dashboard | Required if you upload product/category images |
| `CLOUDINARY_API_KEY` | Cloudinary dashboard | |
| `CLOUDINARY_API_SECRET` | Cloudinary dashboard | |

---

## Optional — Redis (sessions / cache)

| Key | Where to get / example | Notes |
|-----|------------------------|--------|
| `REDIS_URL` | Render Redis or [Upstash](https://upstash.com) | **Optional.** If not set, Redis is disabled: sessions use memory, token blacklist and report cache are no-op. No need to set on Render unless you add Redis. |

---

## Optional — OAuth (Google / Facebook / Twitter)

| Key | Where to get | Notes |
|-----|--------------|--------|
| `GOOGLE_CLIENT_ID` | Google Cloud Console | If you use Google sign-in |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console | |
| `GOOGLE_CALLBACK_URL_PROD` | `https://lilybloom-api.onrender.com/auth/google/callback` | |
| `FACEBOOK_APP_ID` | Facebook Developers | If you use Facebook sign-in |
| `FACEBOOK_APP_SECRET` | Facebook Developers | |
| `FACEBOOK_CALLBACK_URL_PROD` | `https://lilybloom-api.onrender.com/auth/facebook/callback` | |
| `TWITTER_CONSUMER_KEY` | Twitter Developer Portal | If you use Twitter sign-in |
| `TWITTER_CONSUMER_SECRET` | Twitter Developer Portal | |
| `TWITTER_CALLBACK_URL_PROD` | `https://lilybloom-api.onrender.com/auth/twitter/callback` | |

---

## Optional — Email (SMTP)

| Key | Where to get | Notes |
|-----|--------------|--------|
| `EMAIL_USER` | Your SMTP email address | For forgot-password / notifications |
| `EMAIL_PASS` | SMTP app password | |

---

## Optional — Stripe (if you add Stripe later)

| Key | Where to get | Notes |
|-----|--------------|--------|
| `STRIPE_PUBLIC_KEY` | Stripe Dashboard | Publishable key (frontend) |
| `STRIPE_SECRET_KEY` | Stripe Dashboard | Secret key (backend) |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhooks | For webhook signing |

---

## Optional — Seed (Render DB)

| Key | Value | Notes |
|-----|--------|--------|
| `SEED_ONCE` | `1` | When set, seed runs only if no users exist (use with “run seed then start” in Docker/Start Command; see “Seed Render DB” above). |

---

## Optional — Seed overrides (only if you run seed on Render)

| Key | Default | Notes |
|-----|--------|--------|
| `SUPERADMIN_EMAIL` | `superadmin@bhupi.com` | Override default superadmin email |
| `ADMIN_EMAIL` | `admin@bhupi.com` | |
| `USER_EMAIL` | `user@bhupi.com` | |
| `SEED_DEFAULT_PASSWORD` | `password123` | Default password for seeded users |
| `SUPERADMIN_NAME` | `Super Admin` | |
| `ADMIN_NAME` | `Admin User` | |
| `USER_NAME` | `Regular User` | |

---

## Quick copy-paste (required only)

Use these **key names** in Render; fill in the values (secrets = generate, URLs = your real URLs):

```
NODE_ENV=production
PORT=5000
DATABASE_URL=<from Render PostgreSQL Internal URL>
ACCESS_TOKEN_SECRET=<generate 32+ char secret>
REFRESH_TOKEN_SECRET=<generate 32+ char secret>
SESSION_SECRET=<generate 32+ char secret>
COOKIE_SECRET=<generate 32+ char secret>
CLIENT_URL_PROD=https://your-app.vercel.app
ALLOWED_ORIGINS=https://your-app.vercel.app
```

---

## Seed Render DB (superadmin, admin, user, categories, products)

To create the default users and data in your **Render** database:

### Option A — Automatic on deploy (recommended)

**Docker deploy** (Dockerfile in `src/server`): The container **start** runs `prisma migrate deploy`, then `npm run seed` (or true), then the server. Set **Environment** → `SEED_ONCE` = `1` so the seed only runs when no users exist. No change needed to Start Command in Render.

**Node runtime** (no Docker): The **render:build** script runs migrations, compile, then seed when `SEED_ONCE=1`. Start Command stays `npm start`.

1. **Environment** → ensure **`SEED_ONCE`** = **`1`** (in render.yaml for blueprint; add in Dashboard if you use Docker).
2. With `SEED_ONCE=1`, the seed only inserts data when there are **no users** in the DB (first deploy or empty DB).

If you already deployed **before** this change, trigger a **Manual Deploy** so the new image/build runs and seed runs once, or use Option B below.

### Option B — Run once manually (Shell)

Use this if the seed didn’t run during build (e.g. first deploy was before seed-in-build was added, or build failed before seed):

1. **Render** → **lilybloom-api** → **Shell**.
2. Run: `npm run seed` (or `npx prisma db seed`).
3. Seed runs once; default users are created (e.g. `superadmin@bhupi.com` / `password123`).

If `ts-node` is missing in the Shell environment, run from your machine with the production **DATABASE_URL** (from Render → Environment):

```powershell
cd src/server
$env:DATABASE_URL="<paste Render DATABASE_URL>"
$env:SEED_ONCE="1"
npm run seed
```

---

## Login returns "Email or password is incorrect" for seed user

If you get `{"status":"fail","message":"Email or password is incorrect."}` when signing in with `superadmin@bhupi.com` / `password123`:

1. **Seed may not have run** — The DB might have no users. Ensure **Start Command** (or Docker Command) runs the seed before the app (see Option A above), or run the seed once in **Render → Shell**: `npm run seed`.
2. **Check env overrides** — If you set `SUPERADMIN_EMAIL` or `SEED_DEFAULT_PASSWORD` on Render, use those values to sign in (e.g. the email/password you configured).
3. **Migrations first** — If tables don’t exist, run migrations (see “If you get The table … does not exist” below), then run the seed.

API responses use a unified format: success responses include `success: true` and `data`/`user`; error responses include `success: false`, `status` (`"fail"` for 4xx, `"error"` for 5xx), and `message`.

---

## If you get "The table \`public.Category\` (or Cart, etc.) does not exist"

The production database has no schema. Run migrations **once**:

1. **From your machine (recommended):**
   - Copy your production **DATABASE_URL** from Render → **lilybloom-api** → **Environment** (or from Neon if you use Neon).
   - In a terminal (from repo root):
   ```bash
   cd src/server
   ```
   - **Windows PowerShell:**
   ```powershell
   $env:DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
   npm run migrate:deploy
   ```
   - **macOS/Linux:**
   ```bash
   export DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"
   npm run migrate:deploy
   ```
   Replace the URL with your real production connection string. After it succeeds, all tables (Category, Cart, User, etc.) will exist; no need to redeploy.

2. **Or on Render:** In the Web Service → **Settings** → **Build & Deploy**, set **Build Command** to:
   `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
   Then **Manual Deploy** → **Deploy latest commit** so the build runs and applies migrations.

---

## If build fails with "JavaScript heap out of memory"

The deploy script runs `tsc` with a 460MB heap. If it still OOMs:

1. **Render Dashboard** → **lilybloom-api** → **Environment** → add:
   - **Key:** `NODE_OPTIONS`  
   - **Value:** `--max-old-space-size=1024`  
   (Only if you're on a paid instance with more RAM; 512MB free tier may still OOM.)

2. Or **upgrade** the instance (e.g. to 1GB RAM) so the build has enough memory.

---

## Checklist

- [ ] Required vars set (NODE_ENV, PORT, DATABASE_URL, 4 secrets, CLIENT_URL_PROD, ALLOWED_ORIGINS)
- [ ] Khalti vars added if you use payments
- [ ] Cloudinary vars added if you upload images
- [ ] Redis, OAuth, Email, Stripe only if you use them
- [ ] After first deploy: run migrations (Shell or build command) and optionally seed
