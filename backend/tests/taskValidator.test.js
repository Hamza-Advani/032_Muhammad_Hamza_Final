import { test } from "node:test";
import assert from "node:assert/strict";
import { validateTask } from "../src/validators/taskValidator.js";

const valid = { title: "Finish lab report", description: "Chapter 3", priority: "High", dueDate: "2026-12-30" };

test("accepts a valid task and applies defaults", () => {
  const { errors, data } = validateTask({ title: "  Read notes  ", priority: "Low", dueDate: "2026-12-31" });
  assert.deepEqual(errors, {});
  assert.equal(data.title, "Read notes");
  assert.equal(data.description, "");
  assert.equal(data.status, "Pending");
});

test("requires title, priority and dueDate on create", () => {
  const { errors, data } = validateTask({});
  assert.equal(data, null);
  assert.deepEqual(Object.keys(errors).sort(), ["dueDate", "priority", "title"]);
});

test("rejects an empty title", () => {
  assert.equal(validateTask({ ...valid, title: "   " }).errors.title, "Title is required");
});

test("rejects an invalid priority and status", () => {
  const { errors } = validateTask({ ...valid, priority: "Urgent", status: "Started" });
  assert.match(errors.priority, /Low, Medium, High/);
  assert.match(errors.status, /Pending, Done/);
});

test("rejects malformed and impossible dates", () => {
  assert.ok(validateTask({ ...valid, dueDate: "30-12-2026" }).errors.dueDate);
  assert.ok(validateTask({ ...valid, dueDate: "2026-02-30" }).errors.dueDate);
});

test("partial update needs at least one known field", () => {
  assert.ok(validateTask({}, { partial: true }).errors.body);
  assert.ok(validateTask({ unknown: 1 }, { partial: true }).errors.body);
  assert.deepEqual(validateTask({ status: "Done" }, { partial: true }).data, { status: "Done" });
});

test("rejects a non-object body", () => {
  assert.ok(validateTask([], { partial: true }).errors.body);
  assert.ok(validateTask(null).errors.body);
});
