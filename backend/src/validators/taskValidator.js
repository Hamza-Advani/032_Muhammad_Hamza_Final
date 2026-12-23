export const PRIORITIES = ["Low", "Medium", "High"];
export const STATUSES = ["Pending", "Done"];

const TITLE_MAX = 100;
const DESCRIPTION_MAX = 500;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value) {
  if (typeof value !== "string" || !DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // Rejects impossible dates such as 2026-02-30, which Date would silently roll over.
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const fieldRules = {
  title(value) {
    if (typeof value !== "string" || value.trim() === "") return "Title is required";
    if (value.trim().length > TITLE_MAX) return `Title must be at most ${TITLE_MAX} characters`;
    return null;
  },
  description(value) {
    if (typeof value !== "string") return "Description must be text";
    if (value.trim().length > DESCRIPTION_MAX)
      return `Description must be at most ${DESCRIPTION_MAX} characters`;
    return null;
  },
  priority(value) {
    if (value === undefined || value === null || value === "") return "Priority is required";
    if (!PRIORITIES.includes(value)) return `Priority must be one of: ${PRIORITIES.join(", ")}`;
    return null;
  },
  dueDate(value) {
    if (value === undefined || value === null || value === "") return "Due date is required";
    if (!isValidDate(value)) return "Due date must be a valid date in YYYY-MM-DD format";
    return null;
  },
  status(value) {
    if (!STATUSES.includes(value)) return `Status must be one of: ${STATUSES.join(", ")}`;
    return null;
  },
};

const REQUIRED_ON_CREATE = ["title", "priority", "dueDate"];

/** Validates optional list filters: ?status=Pending|Done&priority=Low|Medium|High&search=text */
export function validateListQuery(query = {}) {
  const errors = {};
  const filters = {};
  const single = (value) => (Array.isArray(value) ? value[0] : value);

  const status = single(query.status);
  if (status !== undefined && status !== "") {
    if (!STATUSES.includes(status)) errors.status = `status filter must be one of: ${STATUSES.join(", ")}`;
    else filters.status = status;
  }
  const priority = single(query.priority);
  if (priority !== undefined && priority !== "") {
    if (!PRIORITIES.includes(priority)) errors.priority = `priority filter must be one of: ${PRIORITIES.join(", ")}`;
    else filters.priority = priority;
  }
  const search = single(query.search);
  if (typeof search === "string" && search.trim()) {
    if (search.trim().length > 100) errors.search = "search must be at most 100 characters";
    else filters.search = search.trim();
  }

  return Object.keys(errors).length ? { errors, filters: null } : { errors, filters };
}

function clean(field, value) {
  return typeof value === "string" ? value.trim() : value;
}

/**
 * Validates a task payload.
 * - create: title, priority and dueDate are required; description defaults to "" and status to "Pending".
 * - update (partial): at least one known field must be present; every present field is validated.
 * Unknown fields are ignored. Returns { errors, data }.
 */
export function validateTask(body, { partial = false } = {}) {
  const errors = {};

  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return { errors: { body: "Request body must be a JSON object" }, data: null };
  }

  const data = {};
  const knownFields = Object.keys(fieldRules);

  for (const field of knownFields) {
    const present = Object.prototype.hasOwnProperty.call(body, field);
    if (!present) {
      if (!partial && REQUIRED_ON_CREATE.includes(field)) {
        errors[field] = fieldRules[field](undefined);
      }
      continue;
    }
    const error = fieldRules[field](body[field]);
    if (error) errors[field] = error;
    else data[field] = clean(field, body[field]);
  }

  if (partial && Object.keys(errors).length === 0 && Object.keys(data).length === 0) {
    errors.body = `Provide at least one field to update: ${knownFields.join(", ")}`;
  }

  if (!partial) {
    data.description ??= "";
    data.status ??= "Pending";
  }

  return { errors, data: Object.keys(errors).length ? null : data };
}
