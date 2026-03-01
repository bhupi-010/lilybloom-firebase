# Go live: Deploy Lilybloom to Firebase

Follow these steps in order to get your app live.

---

## 1. Firebase Console (one-time)

1. Go to [Firebase Console](https://console.firebase.google.com/) and sign in.
2. **Create a project** (or select existing) → note the **Project ID** (e.g. `lilybloom-firebase`).
3. Enable:
   - **Build → Firestore Database** → Create database → Start in **test mode** (you can lock rules later).
   - **Build → Storage** → Get started (default bucket).
   - **Build → Functions** → If prompted, **upgrade to Blaze** (pay-as-you-go; free tier still applies).
   - **Build → Hosting** → Get started (optional; for the Next.js site).
4. **Service account key** (for API + Firestore + Storage):
   - **Project settings** (gear) → **Service accounts** → **Generate new private key** → save the JSON file (e.g. `serviceAccountKey.json`).  
   - **Do not commit this file.** Add `serviceAccountKey.json` to `.gitignore` if it lives in the repo folder.

---

## 2. Set project ID in the repo

Edit **`.firebaserc`** and set your real project ID:

```json
{
  "projects": {
    "default": "YOUR_ACTUAL_PROJECT_ID"
  }
}
```

Replace `YOUR_ACTUAL_PROJECT_ID` with the value from the Firebase Console.

---

## 3. Server environment variables

In **`src/server/.env`** set at least:

```env
FIREBASE_MODE=true
GCLOUD_PROJECT=YOUR_ACTUAL_PROJECT_ID
NODE_ENV=production

# Credentials: use ONE of these
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json
# OR paste full JSON (e.g. for Cloud Functions):
# FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}

# Auth / cookies (use strong random values)
ACCESS_TOKEN_SECRET=your-long-random-secret
REFRESH_TOKEN_SECRET=your-long-random-secret
SESSION_SECRET=your-session-secret
COOKIE_SECRET=your-cookie-secret

# CORS: your live client URL (no trailing slash)
ALLOWED_ORIGINS=https://YOUR_PROJECT_ID.web.app
CLIENT_URL_PROD=https://YOUR_PROJECT_ID.web.app
```

For local testing you can keep `CLIENT_URL_DEV=http://localhost:3000` and add it to `ALLOWED_ORIGINS` if needed.

---

## 4. Build the Next.js client (for Hosting)

From the **project root**:

```bash
cd src/client
npm install
npm run build
```

This produces **`src/client/out`** (static export). Firebase Hosting will serve this folder.

---

## 5. Deploy to Firebase

From the **project root** (`d:\projects\lilybloomFirebase`):

```bash
# Install Firebase CLI once (if needed)
npm install -g firebase-tools
firebase login

# Use your project
firebase use default

# Install server deps (needed for predeploy build)
npm install --prefix src/server

# Deploy everything (Hosting + Functions + rules)
firebase deploy
```

Predeploy will:

- Build the server (`src/server`).
- Copy the build into `functions/dist`.

Then Firebase will deploy:

- **Hosting** from `src/client/out` (if that folder exists).
- **Cloud Function** `api` (your Express server).
- **Firestore** and **Storage** rules.

Note the URLs in the deploy output (e.g. Hosting URL and Function URL).

---

## 6. Set Cloud Function environment variables

The `api` function needs the same env as your server.

1. **Firebase Console** → **Build** → **Functions**.
2. Click the **api** function.
3. Open **Configuration** / **Environment variables** (or **Secrets**).
4. Add at least:
   - `FIREBASE_MODE` = `true`
   - `GCLOUD_PROJECT` = your project ID
   - `FIREBASE_SERVICE_ACCOUNT_JSON` = full JSON string of your service account (or rely on default credentials; then you may not need this).
   - `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `SESSION_SECRET`, `COOKIE_SECRET` (same as in step 3).
   - `ALLOWED_ORIGINS` = `https://YOUR_PROJECT_ID.web.app`
   - `CLIENT_URL_PROD` = `https://YOUR_PROJECT_ID.web.app`

Redeploy the function after changing env (or use `firebase deploy --only functions`).

---

## 7. Point the client to the live API

Your app calls the API at the **Function URL** with an `/api` prefix (Hosting rewrites send `/api/*` to the function).

**Option A – Hosting rewrites (recommended)**  
If users open the site at `https://YOUR_PROJECT_ID.web.app`, set:

- **`src/client/.env.production`** (or your production env):
  ```env
  NEXT_PUBLIC_API_URL=https://YOUR_PROJECT_ID.web.app/api
  ```
  Then **rebuild the client** and **redeploy**:
  ```bash
  cd src/client && npm run build
  firebase deploy --only hosting
  ```

**Option B – Direct function URL**  
If you use the raw function URL:

```env
NEXT_PUBLIC_API_URL=https://us-central1-YOUR_PROJECT_ID.cloudfunctions.net/api
```

Use the same value when building the client so it’s baked into the static export.

---

## 8. Verify

1. Open **Hosting URL**: `https://YOUR_PROJECT_ID.web.app`.
2. Sign up / sign in (creates users in Firestore).
3. Check **Firestore** in the console: `users` (and optionally `products`, `categories`, `carts`) should appear.
4. Check **Storage**: upload a product/category image and confirm it appears in the bucket.

---

## Quick checklist

- [ ] Firebase project created; Firestore, Storage, Functions (Blaze), Hosting enabled
- [ ] Service account key downloaded and kept secure
- [ ] `.firebaserc` updated with project ID
- [ ] `src/server/.env` set (FIREBASE_MODE, GCLOUD_PROJECT, credentials, secrets, ALLOWED_ORIGINS, CLIENT_URL_PROD)
- [ ] `src/client` built: `npm run build` (produces `src/client/out`)
- [ ] `firebase deploy` run from project root
- [ ] Function `api` env vars set in Firebase Console (and function redeployed if needed)
- [ ] Client built with `NEXT_PUBLIC_API_URL` pointing to live API (`https://YOUR_PROJECT_ID.web.app/api` or function URL)
- [ ] Hosting redeployed after changing API URL
- [ ] Smoke test: open site, sign up, browse, upload image

Your app is live when the Hosting URL loads and the client can sign in and call the API (e.g. products, cart).
