const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const TASKS_URL = `${API_URL}/api/tasks`;

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Check your internet connection or try again in a moment."
    );
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const fallback =
      response.status >= 500
        ? "The server ran into a problem. Please try again shortly."
        : `Request failed (${response.status})`;
    throw new ApiError(body?.message || fallback, {
      status: response.status,
      errors: body?.errors ?? null,
    });
  }

  return body;
}

export const taskService = {
  async getAll() {
    const body = await request(TASKS_URL);
    return body.data;
  },

  async getById(id) {
    const body = await request(`${TASKS_URL}/${encodeURIComponent(id)}`);
    return body.data;
  },

  async create(task) {
    const body = await request(TASKS_URL, { method: "POST", body: JSON.stringify(task) });
    return body.data;
  },

  async update(id, changes) {
    const body = await request(`${TASKS_URL}/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    });
    return body.data;
  },

  async remove(id) {
    await request(`${TASKS_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
  },
};
