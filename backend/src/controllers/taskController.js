import { validateListQuery, validateTask } from "../validators/taskValidator.js";

const notFound = (res) => res.status(404).json({ message: "Task not found" });

const validationFailed = (res, errors) =>
  res.status(400).json({ message: Object.values(errors)[0], errors });

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function applyFilters(tasks, { status, priority, search }) {
  const term = search?.toLowerCase();
  return tasks.filter(
    (task) =>
      (!status || task.status === status) &&
      (!priority || task.priority === priority) &&
      (!term || task.title.toLowerCase().includes(term) || (task.description || "").toLowerCase().includes(term))
  );
}

/** Builds the task route handlers around a repository, so tests can supply an in-memory one. */
export function createTaskController(repository) {
  return {
    async getAll(req, res, next) {
      try {
        const { errors, filters } = validateListQuery(req.query);
        if (!filters) return validationFailed(res, errors);
        const tasks = applyFilters(await repository.findAll(), filters);
        res.status(200).json({ count: tasks.length, data: tasks });
      } catch (error) {
        next(error);
      }
    },

    async getStats(req, res, next) {
      try {
        const tasks = await repository.findAll();
        const today = todayISO();
        const pending = tasks.filter((t) => t.status === "Pending");
        const byPriority = { High: 0, Medium: 0, Low: 0 };
        for (const t of pending) byPriority[t.priority] = (byPriority[t.priority] ?? 0) + 1;
        res.status(200).json({
          data: {
            total: tasks.length,
            pending: pending.length,
            done: tasks.length - pending.length,
            overdue: pending.filter((t) => t.dueDate < today).length,
            dueToday: pending.filter((t) => t.dueDate === today).length,
            pendingByPriority: byPriority,
            completionRate: tasks.length ? Math.round(((tasks.length - pending.length) / tasks.length) * 100) : 0,
          },
        });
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
