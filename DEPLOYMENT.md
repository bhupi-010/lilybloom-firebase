# Deploying Lilybloom (Vercel + Render)

This project has two parts:

- **Frontend (client)** — Next.js app in `src/client` → deploy on **Vercel**
- **Backend (server)** — Node/Express + PostgreSQL in `src/server` → deploy on **Render** (or Railway, Fly.io)

---

## Deploy the backend on Render

### Option A: Render Dashboard (step by step)

1. **Push your code to GitHub** (if not already).

2. Go to [render.com](https://render.com) and sign in with GitHub.

3. **Create a PostgreSQL database**
   - **Dashboard** → **New +** → **PostgreSQL**.
   - Name it (e.g. `lilybloom-db`).
   - Region: choose closest to you.
   - Create. Copy the **Internal Database URL** (or **External** if you’ll connect from outside Render).

4. **Create a Web Service (backend)**
   - **Dashboard** → **New +** → **Web Service**.
   - Connect your repository (the one that contains `src/server`).
   - **Configure:**
     - **Name:** e.g. `lilybloom-api`
     - **Region:** same as the DB (or closest).
     - **Root Directory:** set to **`src/server`** (required).
     - **Runtime:** Node.
     - **Build Command:** `npm install && npx prisma generate && npx prisma migrate deploy && npm run build`
     - **Start Command:** `npm start`
     - **Instance type:** Free (or paid for always-on).

5. **Environment variables** — in the Web Service → **Environment** tab, add:

   | Key | Value |
   |-----|--------|
   | `NODE_ENV` | `production` |
   | `PORT` | `5000` (Render sets `PORT` automatically; you can leave this or omit) |
   | `DATABASE_URL` | From your PostgreSQL service: **Internal Database URL** (paste from DB’s **Info** tab) |
   | `ACCESS_TOKEN_SECRET` | Generate a long random string (e.g. `openssl rand -hex 32`) |
   | `REFRESH_TOKEN_SECRET` | Another long random string |
   | `SESSION_SECRET` | Another long random string |
   | `COOKIE_SECRET` | Another long random string |
   | `CLIENT_URL_PROD` | Your frontend URL, e.g. `https://your-app.vercel.app` (update after Vercel deploy) |
   | `ALLOWED_ORIGINS` | Same as `CLIENT_URL_PROD` (comma-separated if you have several) |

   Optional (add if you use them):

   | Key | Value |
   |-----|--------|
   | `REDIS_URL` | Redis connection URL (create a Redis instance on Render or use Upstash) |
   | `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret |
   | `KHALTI_TEST_SECRET_KEY` or `KHALTI_SECRET_KEY` | Khalti payment keys |

6. **Deploy** — click **Create Web Service**. Render will build and start the server.

7. **Run database migrations** (first time)
   - After the first deploy, open the **Shell** tab of your Web Service (or use **Manual Deploy** with a build command that runs migrations).
   - Or run locally: set `DATABASE_URL` to your Render DB **External** URL, then from `src/server` run:
     ```bash
     npx prisma migrate deploy
     npx prisma db seed   # optional: seed admin users
     ```
   - Or add a **pre-start** step in Render: in **Environment** add a **Build Command** that runs migrations, e.g. `npm install && npx prisma generate && npx prisma migrate deploy && npm run build` (and keep **Start Command** as `npm start`).

8. **Note your backend URL** — e.g. `https://lilybloom-api.onrender.com` (no trailing slash). You’ll use this in Vercel env vars.

**If you get "The table \`public.Cart\` does not exist" (or any table):** the database has no schema. Run migrations once:
- **From your machine:** set `DATABASE_URL` in env to your production DB URL (Neon/Render **External** URL), then from `src/server` run: `npm run migrate:deploy` (or `npx prisma migrate deploy`). Then redeploy or just refresh — tables will exist.
- **On Render:** ensure **Build Command** includes `npx prisma migrate deploy` (see above). Trigger a **Manual Deploy** so the build runs again and applies migrations.

### Option B: Render Blueprint (render.yaml)

A **render.yaml** is in the repo root. To use it:

1. Push the repo to GitHub.
2. **Dashboard** → **New +** → **Blueprint**.
3. Connect the repo. Render will read **render.yaml** and create:
   - A **PostgreSQL** database.
   - A **Web Service** with root `src/server`, build and start commands set.

4. In the Web Service → **Environment**, add the same env vars as in Option A (secrets and `CLIENT_URL_PROD`, `ALLOWED_ORIGINS`). Link `DATABASE_URL` to the database if the Blueprint created it.

5. Deploy. Then run migrations (Shell or local with External DB URL) and note the backend URL.

---

## Backend environment variables (reference)

Copy from `src/server/.env.example` and set on Render (or your backend host):

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection URL |
| `PORT` | Yes | Server port (e.g. `5000`) |
| `NODE_ENV` | Yes | `production` |
| `ACCESS_TOKEN_SECRET` | Yes | JWT access token secret |
| `REFRESH_TOKEN_SECRET` | Yes | JWT refresh token secret |
| `SESSION_SECRET` | Yes | Session secret |
| `COOKIE_SECRET` | Yes | Cookie encryption secret |
| `CLIENT_URL_PROD` | Yes | Your Vercel frontend URL (e.g. `https://your-app.vercel.app`) |
| `CLIENT_URL_DEV` | Optional | e.g. `http://localhost:3000` |
| `ALLOWED_ORIGINS` | Yes | Comma-separated origins (include `CLIENT_URL_PROD`) |
| `REDIS_URL` | If used | Redis connection URL |
| `CLOUDINARY_CLOUD_NAME` | If uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | If uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | If uploads | Cloudinary API secret |
| `KHALTI_SECRET_KEY` or `KHALTI_TEST_SECRET_KEY` | If payments | Khalti keys |

Note your backend URL, e.g. `https://lilybloom-api.onrender.com` (no trailing slash).

---

## Step 2: Deploy the frontend to Vercel

### Option A: Vercel Dashboard (recommended)

1. **Push your code to GitHub** (if not already).

2. Go to [vercel.com](https://vercel.com) and sign in with GitHub.

3. **Add New Project** → import your repository.

4. **Configure the project:**
   - **Root Directory:** Click **Edit** and set to **`src/client`** (required).
   - **Framework Preset:** Next.js (auto-detected).
   - **Build Command:** `npm run build` (default).
   - **Output Directory:** leave default.

5. **Environment variables** — go to **Settings → Environment Variables**. Add these for **Production** (and **Preview** if you want preview deployments to use the same API):

   | Name | Value | Notes |
   |------|--------|------|
   | `NEXT_PUBLIC_API_URL` | `https://lilybloom-api.onrender.com` | Backend base URL (no path) |
   | `NEXT_PUBLIC_API_URL_PROD` | `https://lilybloom-api.onrender.com` | Same; used for REST/GraphQL |
   | `NEXT_PUBLIC_API_URL_DEV` | `http://localhost:5000` | Optional; for preview or local |

   Backend URL for this project: `https://lilybloom-api.onrender.com`.

6. Click **Deploy**. Vercel will build and host the Next.js app.

### Option B: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# From repo root
cd src/client
vercel

# When prompted:
# - Link to existing project or create new
# - Set Root Directory to . (current folder = src/client)
# Add env vars when prompted or in Vercel Dashboard → Settings → Environment Variables
```

After linking, in [Vercel Dashboard](https://vercel.com/dashboard) → your project → **Settings → General**, set **Root Directory** to `src/client` if you deploy from the repo root.

---

## Step 3: Point the backend to your frontend

On your backend host (Render/Railway/Fly.io), set:

- **Production:**  
  `CLIENT_URL_PROD=https://your-app.vercel.app`  
  (or your custom domain after you add it)

- **CORS:** Ensure `ALLOWED_ORIGINS` includes this URL so the browser can call your API.

---

## Environment files reference

### Vercel (frontend) — `src/client/.env.example`

Use these as the **exact names** when adding env vars in Vercel Dashboard:

```env
# Required for production (set in Vercel Dashboard)
NEXT_PUBLIC_API_URL=https://lilybloom-api.onrender.com
NEXT_PUBLIC_API_URL_PROD=https://lilybloom-api.onrender.com

# Optional (for preview or local)
NEXT_PUBLIC_API_URL_DEV=http://localhost:5000
```

### Backend — `src/server/.env.example`

Copy to `src/server/.env` locally; on Render/Railway/Fly.io set the same variables in the host’s env config. See the file for the full list; minimum for production:

- `DATABASE_URL`, `PORT`, `NODE_ENV=production`
- `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `SESSION_SECRET`, `COOKIE_SECRET`
- `CLIENT_URL_PROD`, `ALLOWED_ORIGINS`
- Optional: `REDIS_URL`, `CLOUDINARY_*`, `KHALTI_*`, etc.

---

## Step 4 (optional): Custom domain on Vercel

1. Vercel project → **Settings → Domains**.
2. Add your domain (e.g. `lilybloom.com` or `www.lilybloom.com`).
3. Add the DNS records Vercel shows at your registrar (A record and/or CNAME).
4. After DNS propagates, set `CLIENT_URL_PROD` on the backend to this domain.

---

## Checklist

- [ ] Backend deployed and healthy (e.g. health or root endpoint works).
- [ ] Backend env has `CLIENT_URL_PROD`, DB, Redis (if used), and all secrets.
- [ ] Vercel project has **Root Directory** = `src/client`.
- [ ] Vercel env: `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_API_URL_PROD` = backend base URL (e.g. `https://lilybloom-api.onrender.com`, no path).
- [ ] Backend `ALLOWED_ORIGINS` includes your Vercel URL (and custom domain if used).

---

## Quick reference: Vercel root directory

If **Root Directory** is not set to `src/client`, the build will fail (Next.js and `package.json` are inside `src/client`). Always set:

**Root Directory:** `src/client`
