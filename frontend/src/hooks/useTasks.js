import { useCallback, useEffect, useState } from "react";
import { taskService } from "../services/taskService.js";

/** Loads tasks from the API and exposes CRUD actions that keep local state in sync. */
export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    taskService
      .getAll()
      .then((data) => {
        if (!active) return;
        setTasks(data);
        setError(null);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const loadTasks = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const addTask = useCallback(async (task) => {
    const created = await taskService.create(task);
    setTasks((current) => [created, ...current]);
    return created;
  }, []);

  const updateTask = useCallback(async (id, changes) => {
    const updated = await taskService.update(id, changes);
    setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
    return updated;
  }, []);

  const deleteTask = useCallback(async (id) => {
    await taskService.remove(id);
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  return { tasks, loading, error, loadTasks, addTask, updateTask, deleteTask };
}
