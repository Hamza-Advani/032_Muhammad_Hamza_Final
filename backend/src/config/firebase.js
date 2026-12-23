import { config } from "./env.js";

/**
 * Which Firestore connection the server uses:
 * - "admin":  Firebase Admin SDK with a service account (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY)
 * - "web":    Firebase JS SDK (Firestore Lite, REST) with the project's web API key (FIREBASE_PROJECT_ID, FIREBASE_API_KEY)
 * - null:     not configured
 */
export function getFirebaseMode() {
  const { projectId, clientEmail, privateKey, apiKey } = config.firebase;
  if (projectId && clientEmail && privateKey) return "admin";
  if (projectId && apiKey) return "web";
  return null;
}

export function isFirebaseConfigured() {
  return getFirebaseMode() !== null;
}

let adminDb = null;
let webDb = null;

export async function getAdminDb() {
  if (adminDb) return adminDb;
  const { initializeApp, cert, getApps } = await import("firebase-admin/app");
  const { getFirestore } = await import("firebase-admin/firestore");
  const app =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId: config.firebase.projectId,
        clientEmail: config.firebase.clientEmail,
        privateKey: config.firebase.privateKey,
      }),
    });
  adminDb = getFirestore(app);
  return adminDb;
}

export async function getWebDb() {
  if (webDb) return webDb;
  const { initializeApp, getApps } = await import("firebase/app");
  const { getFirestore } = await import("firebase/firestore/lite");
  const app =
    getApps()[0] ??
    initializeApp({ apiKey: config.firebase.apiKey, projectId: config.firebase.projectId });
  webDb = getFirestore(app);
  return webDb;
}

export function missingConfigError() {
  return new Error(
    "Firebase is not configured. Set FIREBASE_PROJECT_ID plus either a service account (FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) or FIREBASE_API_KEY in .env"
  );
}
