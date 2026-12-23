import { useCallback, useMemo, useState } from "react";
import Header from "../components/Header.jsx";
import DashboardStats from "../components/DashboardStats.jsx";
import SearchBar from "../components/SearchBar.jsx";
import FilterTabs from "../components/FilterTabs.jsx";
import TaskList from "../components/TaskList.jsx";
import TaskForm from "../components/TaskForm.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmationModal from "../components/ConfirmationModal.jsx";
import { ErrorState, LoadingState, Toast } from "../components/StatusViews.jsx";
import { useTasks } from "../hooks/useTasks.js";
import { useToast } from "../hooks/useToast.js";
import { SORTERS } from "../utils/taskUtils.js";

export default function DashboardPage() {
  const { tasks, loading, error, loadTasks, addTask, updateTask, deleteTask } = useTasks();
  const { toast, showToast, dismissToast } = useToast();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("dueDate");
  const [formState, setFormState] = useState(null); // null | { mode: "create" } | { mode: "edit", task }
  const [taskToDelete, setTaskToDelete] = useState(null);

  const counts = useMemo(() => {
    const pending = tasks.filter((task) => task.status === "Pending").length;
    return { All: tasks.length, Pending: pending, Done: tasks.length - pending };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks
      .filter((task) => statusFilter === "All" || task.status === statusFilter)
      .filter(
        (task) =>
          !term ||
          task.title.toLowerCase().includes(term) ||
          (task.description || "").toLowerCase().includes(term)
      )
      .sort(SORTERS[sortBy]);
  }, [tasks, search, statusFilter, sortBy]);

  const openCreate = useCallback(() => setFormState({ mode: "create" }), []);
  const closeForm = useCallback(() => setFormState(null), []);
  const closeDelete = useCallback(() => setTaskToDelete(null), []);

  async function handleSubmit(values) {
    if (formState.mode === "edit") {
      await updateTask(formState.task.id, values);
      showToast("Task updated");
    } else {
      await addTask(values);
      showToast("Task added");
    }
    setFormState(null);
  }

  async function handleToggle(task) {
    const status = task.status === "Done" ? "Pending" : "Done";
    try {
      await updateTask(task.id, { status });
      showToast(status === "Done" ? "Marked as done" : "Moved back to pending");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleDelete() {
    await deleteTask(taskToDelete.id);
    setTaskToDelete(null);
    showToast("Task deleted");
  }

  return (
    <div className="app">
      <Header onAddTask={openCreate} pendingCount={loading || error ? null : counts.Pending} />

      <main className="container main">
        {!loading && !error && <DashboardStats tasks={tasks} />}

        <section className="panel" aria-label="Tasks">
          <div className="toolbar">
            <SearchBar value={search} onChange={setSearch} />
            <div className="toolbar__right">
              <FilterTabs value={statusFilter} onChange={setStatusFilter} counts={counts} />
              <label className="sort">
                <span className="sr-only">Sort tasks</span>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="sort__select">
                  <option value="dueDate">Sort: Due date</option>
                  <option value="priority">Sort: Priority</option>
                  <option value="newest">Sort: Newest</option>
                </select>
              </label>
            </div>
          </div>

          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={loadTasks} />
          ) : (
            <TaskList
              tasks={visibleTasks}
              hasAnyTasks={tasks.length > 0}
              onToggle={handleToggle}
              onEdit={(task) => setFormState({ mode: "edit", task })}
              onDelete={setTaskToDelete}
              onAddTask={openCreate}
              onClearFilters={() => {
                setSearch("");
                setStatusFilter("All");
              }}
            />
          )}
        </section>
      </main>

      <footer className="footer container">
        Web Technologies Lab · Final Term Fall 2026 · Muhammad Hamza (032)
      </footer>

      {formState && (
        <Modal title={formState.mode === "edit" ? "Edit task" : "New task"} onClose={closeForm}>
          <TaskForm initialTask={formState.task} onSubmit={handleSubmit} onCancel={closeForm} />
        </Modal>
      )}

      {taskToDelete && (
        <ConfirmationModal
          title="Delete task?"
          message={`"${taskToDelete.title}" will be permanently removed. This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={closeDelete}
        />
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
