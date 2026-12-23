import { validateTask } from "../validators/taskValidator.js";

const notFound = (res) => res.status(404).json({ message: "Task not found" });

const validationFailed = (res, errors) =>
  res.status(400).json({ message: Object.values(errors)[0], errors });

/** Builds the task route handlers around a repository, so tests can supply an in-memory one. */
export function createTaskController(repository) {
  return {
    async getAll(req, res, next) {
      try {
        const tasks = await repository.findAll();
        res.status(200).json({ count: tasks.length, data: tasks });
      } catch (error) {
        next(error);
      }
    },

    async getById(req, res, next) {
      try {
        const task = await repository.findById(req.params.id);
        if (!task) return notFound(res);
        res.status(200).json({ data: task });
      } catch (error) {
        next(error);
      }
    },

    async create(req, res, next) {
      try {
        const { errors, data } = validateTask(req.body);
        if (!data) return validationFailed(res, errors);
        const task = await repository.create(data);
        res.status(201).json({ message: "Task created successfully", data: task });
      } catch (error) {
        next(error);
      }
    },

    async update(req, res, next) {
      try {
        const { errors, data } = validateTask(req.body, { partial: true });
        if (!data) return validationFailed(res, errors);
        const task = await repository.update(req.params.id, data);
        if (!task) return notFound(res);
        res.status(200).json({ message: "Task updated successfully", data: task });
      } catch (error) {
        next(error);
      }
    },

    async remove(req, res, next) {
      try {
        const task = await repository.remove(req.params.id);
        if (!task) return notFound(res);
        res.status(200).json({ message: "Task deleted successfully", data: task });
      } catch (error) {
        next(error);
      }
    },
  };
}
