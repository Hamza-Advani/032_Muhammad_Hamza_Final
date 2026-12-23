import { config } from "./config/env.js";
import { isFirebaseConfigured } from "./config/firebase.js";
import { createApp } from "./app.js";
import { firestoreTaskRepository } from "./repositories/taskRepository.js";

const app = createApp({ taskRepository: firestoreTaskRepository });

app.listen(config.port, () => {
  console.log(`Student Task Tracker API running on port ${config.port}`);
  console.log(`Allowed frontend origins: ${config.frontendUrls.join(", ")}`);
  if (!isFirebaseConfigured()) {
    console.warn(
      "WARNING: Firebase credentials are missing. Task endpoints will return 500 until FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY are set."
    );
  }
});
