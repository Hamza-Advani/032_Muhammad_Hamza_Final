import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { config } from "./env.js";

let db = null;

export function isFirebaseConfigured() {
  const { projectId, clientEmail, privateKey } = config.firebase;
  return Boolean(projectId && clientEmail && privateKey);
}

/** Returns the Firestore instance, initialising the Admin SDK on first use. */
export function getDb() {
  if (db) return db;

  if (!isFirebaseConfigured()) {
    throw new Error(
      "Firebase is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env"
    );
  }

  if (!getApps().length) {
    initializeApp({
      credential: cert({
        projectId: config.firebase.projectId,
        clientEmail: config.firebase.clientEmail,
        privateKey: config.firebase.privateKey,
      }),
    });
  }

  db = getFirestore();
  return db;
}
