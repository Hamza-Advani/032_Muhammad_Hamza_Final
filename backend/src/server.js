import express from "express";
import { config } from "./config/env.js";
import { getFirebaseMode } from "./config/firebase.js";
import { createApp } from "./createApp.js";
import { firestoreTaskRepository } from "./repositories/taskRepository.js";

const app = express();
app.disable("x-powered-by");
app.use(createApp({ taskRepository: firestoreTaskRepository }));

// On Vercel the exported app is invoked per request; everywhere else (local, Render) start a server.
if (!process.env.VERCEL) {
  app.listen(config.port, () => {
    console.log(`Student Task Tracker API running on port ${config.port}`);
    console.log(`Allowed frontend origins: ${config.frontendUrls.join(", ")}`);
    const mode = getFirebaseMode();
    if (mode) console.log(`Firestore connection: ${mode === "admin" ? "Firebase Admin SDK" : "Firebase JS SDK (web API key)"}`);
    else console.warn("WARNING: Firebase credentials are missing. Task endpoints will return 500 until they are set in .env");
  });
}

export default app;
