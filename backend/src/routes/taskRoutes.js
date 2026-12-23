import { Router } from "express";
import { createTaskController } from "../controllers/taskController.js";

export function createTaskRouter(repository) {
  const controller = createTaskController(repository);
  const router = Router();

  router.get("/", controller.getAll);
  router.get("/stats", controller.getStats);
  router.get("/:id", controller.getById);
  router.post("/", controller.create);
  router.put("/:id", controller.update);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.remove);

  return router;
}
