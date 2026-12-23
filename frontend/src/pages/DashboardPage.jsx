import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "../components/Header.jsx";
import DashboardStats from "../components/DashboardStats.jsx";
import SearchBar from "../components/SearchBar.jsx";
import FilterTabs from "../components/FilterTabs.jsx";
import BulkActions from "../components/BulkActions.jsx";
import TaskList from "../components/TaskList.jsx";
import TaskForm from "../components/TaskForm.jsx";
import Modal from "../components/Modal.jsx";
import ConfirmationModal from "../components/ConfirmationModal.jsx";
import { ErrorState, LoadingState, Toast } from "../components/StatusViews.jsx";
import { useTasks } from "../hooks/useTasks.js";
import { useToast } from "../hooks/useToast.js";
import { useTheme } from "../hooks/useTheme.js";
import { PRIORITIES, SORTERS } from "../utils/taskUtils.js";
import { exportTasksToCsv } from "../utils/exportCsv.js";

export default function DashboardPage() {
  const { tasks, loading, error, loadTasks, addTask, updateTask, deleteTask } = useTasks();
  const { toast, showToast, dismissToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("dueDate");
  const [formState, setFormState] = useState(null); // null | { mode: "create" } | { mode: "edit", task }
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);

  const counts = useMemo(() => {
    const pending = tasks.filter((task) => task.status === "Pending").length;
    return { All: tasks.length, Pending: pending, Done: tasks.length - pending };
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks
      .filter((task) => statusFilter === "All" || task.status === statusFilter)
      .filter((task) => priorityFilter === "All" || task.priority === priorityFilter)
      .filter(
        (task) =>
          !term ||
          task.title.toLowerCase().includes(term) ||
          (task.description || "").toLowerCase().includes(term)
      )
      .sort(SORTERS[sortBy]);
  }, [tasks, search, statusFilter, priorityFilter, sortBy]);

  const pendingVisible = visibleTasks.filter((task) => task.status === "Pending");

  const openCreate = useCallback(() => setFormState({ mode: "create" }), []);
  const closeForm = useCallback(() => setFormState(null), []);
  const closeDelete = useCallback(() => setTaskToDelete(null), []);
  const closeClear = useCallback(() => setConfirmClear(false), []);

  // Keyboard shortcuts: N = new task, / = focus search (ignored while typing or when a dialog is open).
  useEffect(() => {
    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target.isContentEditable) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (event.key === "n" || event.key === "N") {
        event.preventDefault();
        openCreate();
      } else if (event.key === "/") {
        event.preventDefault();
        document.querySelector(".search__input")?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openCreate]);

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

  async function handleDuplicate(task) {
    try {
      const { title, description, priority, dueDate } = task;
      await addTask({ title: `${title} (copy)`.slice(0, 100), description, priority, dueDate, status: "Pending" });
      showToast("Task duplicated");
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  async function handleDelete() {
    await deleteTask(taskToDelete.id);
    setTaskToDelete(null);
    showToast("Task deleted");
  }

  async function handleCompleteAll() {
    setBulkBusy(true);
    try {
      await Promise.all(pendingVisible.map((task) => updateTask(task.id, { status: "Done" })));
      showToast(`${pendingVisible.length} task${pendingVisible.length === 1 ? "" : "s"} marked as done`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleClearCompleted() {
    const done = tasks.filter((task) => task.status === "Done");
    setBulkBusy(true);
    try {
      await Promise.all(done.map((task) => deleteTask(task.id)));
      showToast(`${done.length} completed task${done.length === 1 ? "" : "s"} deleted`);
      setConfirmClear(false);
    } finally {
      setBulkBusy(false);
    }
  }

  function handleExport() {
    exportTasksToCsv(visibleTasks);
    showToast(`Exported ${visibleTasks.length} task${visibleTasks.length === 1 ? "" : "s"} to CSV`);
  }

  return (
    <div className="app">
      <Header
        onAddTask={openCreate}
        pendingCount={loading || error ? null : counts.Pending}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="container main">
        {!loading && !error && <DashboardStats tasks={tasks} onOpenTask={(task) => setFormState({ mode: "edit", task })} />}

        <section className="panel" aria-label="Tasks">
          <div className="toolbar">
            <SearchBar value={search} onChange={setSearch} />
            <div className="toolbar__right">
              <FilterTabs value={statusFilter} onChange={setStatusFilter} counts={counts} />
              <label className="sort">
                <span className="sr-only">Filter by priority</span>
                <select
                  value={priorityFilter}
                  onChange={(event) => setPriorityFilter(event.target.value)}
                  className="sort__select"
                  aria-label="Filter by priority"
                >
                  <option value="All">Priority: All</option>
                  {PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      Priority: {priority}
                    </option>
                  ))}
                </select>
              </label>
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

          {!loading && !error && tasks.length > 0 && (
            <BulkActions
              visibleCount={visibleTasks.length}
              pendingVisible={pendingVisible.length}
              doneCount={counts.Done}
              busy={bulkBusy}
              onExport={handleExport}
              onCompleteAll={handleCompleteAll}
              onClearCompleted={() => setConfirmClear(true)}
            />
          )}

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
              onDuplicate={handleDuplicate}
              onAddTask={openCreate}
              onClearFilters={() => {
                setSearch("");
                setStatusFilter("All");
                setPriorityFilter("All");
              }}
            />
          )}
        </section>
      </main>

      <footer className="footer container">
        <span>Web Technologies Lab · Final Term Fall 2026 · Muhammad Hamza (2622-4CS-032)</span>
        <span className="footer__hint">
          Shortcuts: <kbd>N</kbd> new task · <kbd>/</kbd> search
        </span>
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

      {confirmClear && (
        <ConfirmationModal
          title="Clear completed tasks?"
          message={`All ${counts.Done} completed task${counts.Done === 1 ? "" : "s"} will be permanently removed. This cannot be undone.`}
          onConfirm={handleClearCompleted}
          onCancel={closeClear}
        />
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
