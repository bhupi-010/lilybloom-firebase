# Next steps to go live

Do these in order from the **project root** (`d:\projects\lilybloomFirebase`).

---

## Step 1: Build the Next.js client

```powershell
cd src\client
npm install
npm run build
cd ..\..
```

This creates `src/client/out`. Firebase Hosting will serve this.

---

## Step 2: Install server deps (for predeploy)

```powershell
npm install --prefix src/server
```

---

## Step 3: Login and deploy to Firebase

```powershell
firebase login
firebase use default
firebase deploy
```

- **firebase login** – opens browser; sign in with your Google account.
- **firebase use default** – uses project `lilybloom-ecom` from `.firebaserc`.
- **firebase deploy** – runs predeploy (builds server, copies to `functions/dist`), then deploys Hosting, Functions, Firestore rules, Storage rules.

Note the URLs in the output:
- **Hosting:** `https://lilybloom-ecom.web.app`
- **Function api:** `https://us-central1-lilybloom-ecom.cloudfunctions.net/api`

---

## Step 4: Set Cloud Function env vars

The deployed `api` function does **not** see your local `.env` or the JSON file. You must set env in the console:

1. Go to [Firebase Console](https://console.firebase.google.com/) → project **lilybloom-ecom**.
2. **Build** → **Functions** → click the **api** function.
3. Open **Configuration** / **Environment variables** (or **Secrets**).
4. Add (replace with your own secrets in production):

   | Name | Value |
   |------|--------|
   | `FIREBASE_MODE` | `true` |
   | `GCLOUD_PROJECT` | `lilybloom-ecom` |
   | `FIREBASE_SERVICE_ACCOUNT_JSON` | Paste the **entire** content of `src/server/lilybloom-ecom-firebase-adminsdk-fbsvc-927176b5f5.json` as one line (no line breaks, or use the console’s “paste JSON” if available). |
   | `ACCESS_TOKEN_SECRET` | same as in your server `.env` |
   | `REFRESH_TOKEN_SECRET` | same as in your server `.env` |
   | `SESSION_SECRET` | same as in your server `.env` |
   | `COOKIE_SECRET` | same as in your server `.env` |
   | `ALLOWED_ORIGINS` | `https://lilybloom-ecom.web.app` |
   | `CLIENT_URL_PROD` | `https://lilybloom-ecom.web.app` |

5. Save and **redeploy** the function (e.g. **Redeploy** in the function page, or run `firebase deploy --only functions`).

---

## Step 5: Point the client to the live API

Your frontend must call the live API. Two options:

**Option A – Same domain (recommended)**  
Hosting rewrites `/api/*` to the function, so the API base URL is the same as the site:

1. Create or edit **`src/client/.env.production`**:
   ```
   NEXT_PUBLIC_API_URL=https://lilybloom-ecom.web.app/api
   ```

2. Rebuild and redeploy hosting:
   ```powershell
   cd src\client
   npm run build
   cd ..\..
   firebase deploy --only hosting
   ```

**Option B – Direct function URL**  
Use the function URL instead:

- In **`src/client/.env.production`**:  
  `NEXT_PUBLIC_API_URL=https://us-central1-lilybloom-ecom.cloudfunctions.net/api`
- Then rebuild client and redeploy hosting (same as in Option A).

---

## Step 6: Test

1. Open **https://lilybloom-ecom.web.app**
2. Sign up / sign in (creates users in Firestore).
3. Browse products, add to cart, upload an image if you have that flow.
4. In Firebase Console, check **Firestore** and **Storage** for new data.

---

## Quick checklist

- [ ] `cd src/client` → `npm install` → `npm run build`
- [ ] `npm install --prefix src/server`
- [ ] `firebase login` → `firebase use default` → `firebase deploy`
- [ ] Set env vars for function **api** in Firebase Console (including `FIREBASE_SERVICE_ACCOUNT_JSON`)
- [ ] Redeploy function after setting env
- [ ] Add `NEXT_PUBLIC_API_URL` in `src/client/.env.production`, rebuild client, `firebase deploy --only hosting`
- [ ] Open https://lilybloom-ecom.web.app and test

You’re live when the site loads and auth + API calls work.
