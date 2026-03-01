# Firebase-only setup (Lilybloom)

Use this guide to run the app on **Firebase only**: Firestore (DB), Cloud Storage (images), Cloud Functions (API), and Hosting (frontend).

---

## 1. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **Add project** and create a project (e.g. `lilybloom-firebase`).
3. Note the **Project ID** (e.g. `lilybloom-firebase`).

---

## 2. Enable services

In the Firebase Console for your project:

- **Build → Firestore Database** → Create database (start in **test mode** for dev; lock down with rules later).
- **Build → Storage** → Get started (use default bucket).
- **Build → Functions** → Upgrade to **Blaze (pay-as-you-go)** so you can deploy Cloud Functions (free tier still applies within quotas).
- **Build → Hosting** → Get started (optional; used for deploying the Next.js client).

---

## 3. Get credentials and keys

### Service account (required for API + Firestore + Storage)

1. **Project settings** (gear) → **Service accounts**.
2. Click **Generate new private key**.
3. Save the JSON file securely (e.g. `serviceAccountKey.json`).  
   **Do not commit this file to git.**

### Optional: use JSON in env (e.g. Cloud Functions)

- Copy the **entire** JSON content and set it in your environment as **one string**:
  - Env var: `FIREBASE_SERVICE_ACCOUNT_JSON='{"type":"service_account",...}'`

---

## 4. Environment variables (server)

In `src/server/.env` set at least:

```env
# Use Firebase for DB and images
FIREBASE_MODE=true

# Project ID (must match Firebase project)
GCLOUD_PROJECT=your-firebase-project-id

# Option A: Path to service account file (local dev)
GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json

# Option B: Full JSON as string (e.g. Cloud Build / Cloud Functions)
# FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account",...}

# Keep these for auth / cookies / CORS
NODE_ENV=production
PORT=5000
ACCESS_TOKEN_SECRET=your-access-token-secret
REFRESH_TOKEN_SECRET=your-refresh-token-secret
SESSION_SECRET=your-session-secret
COOKIE_SECRET=your-cookie-secret
ALLOWED_ORIGINS=https://your-hosted-client.web.app,https://your-domain.com
CLIENT_URL_PROD=https://your-hosted-client.web.app
```

When `FIREBASE_MODE=true`:

- **DB**: Firestore is used instead of PostgreSQL (Prisma is not used for data).
- **Images**: Firebase Storage is used instead of Cloudinary.

---

## 5. Firebase config in the repo

1. **Project ID**  
   Edit `.firebaserc` and set your project:

   ```json
   {
     "projects": {
       "default": "your-firebase-project-id"
     }
   }
   ```

2. **Hosting**  
   In `firebase.json`, `hosting.public` is set to `src/client/out`.  
   Build the Next.js client with **static export** and output to `src/client/out` (see client docs).

---

## 6. Build and deploy

### Local (API only, no Functions)

```bash
cd src/server
cp .env.example .env
# Edit .env: FIREBASE_MODE=true, GCLOUD_PROJECT, GOOGLE_APPLICATION_CREDENTIALS, etc.
npm install
npm run build
npm run start
```

### Deploy to Firebase (Functions + Hosting + rules)

1. Install Firebase CLI (if needed):

   ```bash
   npm install -g firebase-tools
   firebase login
   ```

2. From the **project root** (`lilybloomFirebase`):

   ```bash
   firebase use default
   npm install --prefix src/server
   firebase deploy
   ```

   This will:

   - Run **predeploy**: build the server and copy `src/server/dist` into `functions/dist`.
   - Deploy **Functions** (Express API as `api`).
   - Deploy **Hosting** (if you built the client into `src/client/out`).
   - Deploy **Firestore** and **Storage** rules from `firestore.rules` and `storage.rules`.

3. Set env for Cloud Functions:

   - **Firebase Console → Build → Functions → your project →** select the `api` function.
   - **Runtime configuration** (or **Environment variables**) and add at least:
     - `FIREBASE_MODE` = `true`
     - `GCLOUD_PROJECT` = your project ID
     - `FIREBASE_SERVICE_ACCOUNT_JSON` = full JSON string **or** rely on default credentials (no extra env).
     - `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, `SESSION_SECRET`, `COOKIE_SECRET`, `ALLOWED_ORIGINS`, `CLIENT_URL_PROD` as needed.

---

## 7. Client (Next.js) and API URL

- Build the client with static export and set the output dir to `src/client/out` (or adjust `firebase.json` `hosting.public`).
- Set **API base URL** to your Functions URL, e.g.:
  - `https://us-central1-<project-id>.cloudfunctions.net/api`  
  or, if you use Hosting rewrites to the function:
  - `https://<project-id>.web.app/api`

In the client env (e.g. `src/client/.env.production`):

```env
NEXT_PUBLIC_API_URL=https://us-central1-your-project-id.cloudfunctions.net/api
```

---

## 8. Firestore rules (reminder)

`firestore.rules` is deployed with `firebase deploy`. For production, replace the permissive rules with proper `request.auth` and role checks.

---

## 9. Summary of keys and config

| What              | Where / Env var                         |
|-------------------|-----------------------------------------|
| Firebase project  | `.firebaserc` → `projects.default`       |
| Project ID        | `GCLOUD_PROJECT` (and Firebase Console) |
| Service account   | `GOOGLE_APPLICATION_CREDENTIALS` (path) or `FIREBASE_SERVICE_ACCOUNT_JSON` (JSON string) |
| Firebase mode     | `FIREBASE_MODE=true` in server env      |
| Function env      | Firebase Console → Functions → `api` → env vars |

Once this is set, the app uses **Firebase only** for DB (Firestore), images (Storage), and API (Cloud Functions), plus optional Hosting for the client.

---

## 10. Firebase-only supported modules

When `FIREBASE_MODE=true`, these are backed by Firestore:

- **Auth** (sign-in, sign-up, password reset)
- **User** (profile, protect/optionalAuth middlewares)
- **Product** (list, by id, by slug, create, update, delete)
- **Category** (list, by id, create, update, delete)
- **Cart** (get, create, add/update/remove items, clear)

Other modules (Order, Payment, Shipment, Transaction, Review, Section, Chat, Reports, Analytics, etc.) still use Prisma in code. For full Firebase-only behavior you’d add Firestore repositories and conditional exports for those modules the same way (e.g. `order.repository.firestore.ts` + conditional export in `order.repository.ts`).
