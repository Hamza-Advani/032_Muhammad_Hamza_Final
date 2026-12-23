export const PRIORITIES = ["Low", "Medium", "High"];
export const STATUSES = ["Pending", "Done"];

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function daysUntil(dueDate) {
  const due = new Date(`${dueDate}T00:00:00`);
  const today = new Date(`${todayISO()}T00:00:00`);
  return Math.round((due - today) / 86400000);
}

export function isOverdue(task) {
  return task.status === "Pending" && daysUntil(task.dueDate) < 0;
}

/** Human-friendly due date label plus a tone used for colouring. */
export function describeDueDate(task) {
  const formatted = new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  if (task.status === "Done") return { formatted, relative: "Completed", tone: "done" };

  const days = daysUntil(task.dueDate);
  if (days < 0) return { formatted, relative: `Overdue by ${-days} day${days === -1 ? "" : "s"}`, tone: "overdue" };
  if (days === 0) return { formatted, relative: "Due today", tone: "soon" };
  if (days === 1) return { formatted, relative: "Due tomorrow", tone: "soon" };
  if (days <= 7) return { formatted, relative: `Due in ${days} days`, tone: "upcoming" };
  return { formatted, relative: `Due in ${days} days`, tone: "later" };
}

export function validateTaskForm(values) {
  const errors = {};
  const title = values.title.trim();
  if (!title) errors.title = "Title is required";
  else if (title.length > 100) errors.title = "Title must be at most 100 characters";

  if (values.description.trim().length > 500)
    errors.description = "Description must be at most 500 characters";

  if (!PRIORITIES.includes(values.priority)) errors.priority = "Choose a priority";

  if (!values.dueDate) errors.dueDate = "Due date is required";
  else if (!DATE_PATTERN.test(values.dueDate) || Number.isNaN(new Date(values.dueDate).getTime()))
    errors.dueDate = "Enter a valid date";

  if (!STATUSES.includes(values.status)) errors.status = "Choose a status";
  return errors;
}

export const SORTERS = {
  dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
  priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.dueDate.localeCompare(b.dueDate),
  newest: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
};
