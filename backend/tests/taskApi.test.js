import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/createApp.js";

// In-memory stand-in for Firestore so routing, validation and status codes can be tested offline.
function createMemoryRepository() {
  const tasks = new Map();
  let nextId = 1;
  return {
    async findAll() {
      return [...tasks.values()];
    },
    async findById(id) {
      return tasks.get(id) ?? null;
    },
    async create(data) {
      const task = { id: String(nextId++), ...data };
      tasks.set(task.id, task);
      return task;
    },
    async update(id, data) {
      if (!tasks.has(id)) return null;
      const task = { ...tasks.get(id), ...data };
      tasks.set(id, task);
      return task;
    },
    async remove(id) {
      const task = tasks.get(id);
      if (!task) return null;
      tasks.delete(id);
      return task;
    },
    async ping() {},
  };
}

const failingRepository = {
  findAll: async () => {
    throw new Error("database unavailable");
  },
};

const validTask = { title: "Submit assignment", description: "Web Tech", priority: "High", dueDate: "2026-12-30" };

let app;
beforeEach(() => {
  app = createApp({ taskRepository: createMemoryRepository(), logRequests: false });
});

test("POST /api/tasks creates a task -> 201", async () => {
  const res = await request(app).post("/api/tasks").send(validTask);
  assert.equal(res.status, 201);
  assert.equal(res.body.data.title, "Submit assignment");
  assert.equal(res.body.data.status, "Pending");
});

test("POST /api/tasks with missing title -> 400", async () => {
  const res = await request(app).post("/api/tasks").send({ ...validTask, title: "" });
  assert.equal(res.status, 400);
  assert.equal(res.body.message, "Title is required");
});

test("POST /api/tasks with malformed JSON -> 400", async () => {
  const res = await request(app).post("/api/tasks").set("Content-Type", "application/json").send("{bad json");
  assert.equal(res.status, 400);
});

test("GET /api/tasks lists tasks -> 200", async () => {
  await request(app).post("/api/tasks").send(validTask);
  const res = await request(app).get("/api/tasks");
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 1);
});

test("GET /api/tasks/:id -> 200, unknown id -> 404", async () => {
  const created = await request(app).post("/api/tasks").send(validTask);
  const found = await request(app).get(`/api/tasks/${created.body.data.id}`);
  assert.equal(found.status, 200);
  const missing = await request(app).get("/api/tasks/does-not-exist");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.message, "Task not found");
});

test("PUT /api/tasks/:id updates -> 200, invalid -> 400, unknown -> 404", async () => {
  const created = await request(app).post("/api/tasks").send(validTask);
  const id = created.body.data.id;

  const updated = await request(app).put(`/api/tasks/${id}`).send({ status: "Done" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.status, "Done");

  const invalid = await request(app).put(`/api/tasks/${id}`).send({ priority: "Urgent" });
  assert.equal(invalid.status, 400);

  const missing = await request(app).put("/api/tasks/does-not-exist").send({ status: "Done" });
  assert.equal(missing.status, 404);
});

test("DELETE /api/tasks/:id -> 200, then 404", async () => {
  const created = await request(app).post("/api/tasks").send(validTask);
  const id = created.body.data.id;
  assert.equal((await request(app).delete(`/api/tasks/${id}`)).status, 200);
  assert.equal((await request(app).delete(`/api/tasks/${id}`)).status, 404);
});

test("/api/items is an alias of /api/tasks", async () => {
  const res = await request(app).get("/api/items");
  assert.equal(res.status, 200);
});

test("database failure -> 500 with a JSON message", async () => {
  const broken = createApp({ taskRepository: failingRepository, logRequests: false });
  const originalError = console.error;
  console.error = () => {};
  try {
    const res = await request(broken).get("/api/tasks");
    assert.equal(res.status, 500);
    assert.ok(res.body.message);
  } finally {
    console.error = originalError;
  }
});

test("unknown route -> 404 JSON", async () => {
  const res = await request(app).get("/api/nope");
  assert.equal(res.status, 404);
  assert.ok(res.body.message);
});

test("GET /api/tasks supports status, priority and search filters", async () => {
  await request(app).post("/api/tasks").send(validTask);
  await request(app).post("/api/tasks").send({ ...validTask, title: "Read notes", priority: "Low", status: "Done" });
  assert.equal((await request(app).get("/api/tasks?status=Done")).body.count, 1);
  assert.equal((await request(app).get("/api/tasks?priority=High")).body.count, 1);
  assert.equal((await request(app).get("/api/tasks?search=notes")).body.data[0].title, "Read notes");
});

test("GET /api/tasks with an invalid filter -> 400", async () => {
  const res = await request(app).get("/api/tasks?status=Started");
  assert.equal(res.status, 400);
  assert.match(res.body.message, /status filter/);
});

test("GET /api/tasks/stats returns counts", async () => {
  await request(app).post("/api/tasks").send(validTask);
  await request(app).post("/api/tasks").send({ ...validTask, status: "Done" });
  const res = await request(app).get("/api/tasks/stats");
  assert.equal(res.status, 200);
  assert.equal(res.body.data.total, 2);
  assert.equal(res.body.data.pending, 1);
  assert.equal(res.body.data.done, 1);
  assert.equal(res.body.data.completionRate, 50);
});
