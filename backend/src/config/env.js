import dotenv from "dotenv";

dotenv.config({ quiet: true });

export const config = {
  port: Number(process.env.PORT) || 5000,
  frontendUrls: (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    // Service-account credentials (Firebase Admin SDK) — preferred.
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    // Hosting dashboards store the key with literal "\n" sequences; turn them back into newlines.
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    // Web API key — used only when no service account is configured.
    apiKey: process.env.FIREBASE_API_KEY,
  },
};
