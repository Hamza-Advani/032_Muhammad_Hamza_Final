import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import { getFirebaseMode, isFirebaseConfigured } from "./config/firebase.js";
import { createTaskRouter } from "./routes/taskRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";

export function createApp({ taskRepository, logRequests = true }) {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        // Requests without an Origin header (Postman, curl, server-to-server) are allowed.
        if (!origin || config.frontendUrls.includes(origin.replace(/\/$/, ""))) {
          return callback(null, true);
        }
        callback(null, false);
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    })
  );
  app.use(express.json({ limit: "100kb" }));
  if (logRequests) app.use(requestLogger);

  app.get("/", (req, res) => {
    res.status(200).json({
      name: "Student Task Tracker API",
      endpoints: ["GET /api/health", "GET /api/tasks", "GET /api/tasks/:id", "POST /api/tasks", "PUT /api/tasks/:id", "DELETE /api/tasks/:id"],
    });
  });

  app.get("/api/health", async (req, res) => {
    let database = "not_configured";
    if (isFirebaseConfigured()) {
      try {
        await taskRepository.ping();
        database = "connected";
      } catch (error) {
        console.error("Health check database ping failed:", error.message);
        database = "error";
      }
    }
    const ok = database === "connected";
    res.status(ok ? 200 : 503).json({
      status: ok ? "ok" : "degraded",
      database,
      provider: "Firebase Firestore",
      connection: { admin: "Firebase Admin SDK", web: "Firebase JS SDK" }[getFirebaseMode()] ?? null,
      timestamp: new Date().toISOString(),
    });
  });

  const taskRouter = createTaskRouter(taskRepository);
  app.use("/api/tasks", taskRouter);
  // The exam brief names the generic resource "items"; keep it as an alias of /api/tasks.
  app.use("/api/items", taskRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
