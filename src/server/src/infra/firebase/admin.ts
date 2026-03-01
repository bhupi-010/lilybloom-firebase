import * as admin from "firebase-admin";

let initialized = false;

export function initFirebase(): void {
  if (initialized) return;

  const useEmulator = process.env.FIRESTORE_EMULATOR_HOST != null;
  const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({ projectId: projectId || undefined });
  } else {
    admin.initializeApp({ projectId: projectId || "lilybloom-firebase" });
  }

  if (useEmulator) {
    process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST;
  }

  initialized = true;
}

export function getAdmin(): admin.app.App {
  if (!initialized) initFirebase();
  return admin.app();
}

export function getFirestore(): admin.firestore.Firestore {
  return getAdmin().firestore();
}

export function getStorage(): admin.storage.Storage {
  return getAdmin().storage();
}
