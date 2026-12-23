import { useState } from "react";
import { PRIORITIES, STATUSES, todayISO, validateTaskForm } from "../utils/taskUtils.js";
import { AlertIcon } from "./Icons.jsx";

const EMPTY_TASK = { title: "", description: "", priority: "Medium", dueDate: "", status: "Pending" };

export default function TaskForm({ initialTask, onSubmit, onCancel }) {
  const isEdit = Boolean(initialTask);
  const [values, setValues] = useState(() =>
    initialTask
      ? {
          title: initialTask.title,
          description: initialTask.description ?? "",
          priority: initialTask.priority,
          dueDate: initialTask.dueDate,
          status: initialTask.status,
        }
      : { ...EMPTY_TASK, dueDate: todayISO() }
  );
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  function setField(name, value) {
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name]) setErrors(validateTaskForm(next));
  }

  function markTouched(name) {
    setTouched((current) => ({ ...current, [name]: true }));
    setErrors(validateTaskForm(values));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validation = validateTaskForm(values);
    setErrors(validation);
    setTouched({ title: true, description: true, priority: true, dueDate: true, status: true });
    if (Object.keys(validation).length) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        priority: values.priority,
        dueDate: values.dueDate,
        status: values.status,
      });
    } catch (err) {
      setServerError(err.message);
      if (err.errors) setErrors((current) => ({ ...current, ...err.errors }));
      setSubmitting(false);
    }
  }

  const fieldError = (name) => (touched[name] ? errors[name] : null);

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert--error" role="alert">
          <AlertIcon width={18} height={18} />
          <span>{serverError}</span>
        </div>
      )}

      <div className={`field ${fieldError("title") ? "has-error" : ""}`}>
        <label htmlFor="title" className="field__label">Title <span className="required">*</span></label>
        <input
          id="title"
          className="field__input"
          value={values.title}
          onChange={(event) => setField("title", event.target.value)}
          onBlur={() => markTouched("title")}
          placeholder="e.g. Complete Web Tech lab report"
          maxLength={120}
          aria-invalid={Boolean(fieldError("title"))}
          aria-describedby="title-error"
        />
        <p id="title-error" className="field__error">{fieldError("title")}</p>
      </div>

      <div className={`field ${fieldError("description") ? "has-error" : ""}`}>
        <label htmlFor="description" className="field__label">
          Description <span className="field__counter">{values.description.trim().length}/500</span>
        </label>
        <textarea
          id="description"
          className="field__input field__textarea"
          value={values.description}
          onChange={(event) => setField("description", event.target.value)}
          onBlur={() => markTouched("description")}
          placeholder="Add details, links or notes (optional)"
          rows={3}
          aria-invalid={Boolean(fieldError("description"))}
        />
        <p className="field__error">{fieldError("description")}</p>
      </div>

      <div className="field">
        <span className="field__label" id="priority-label">Priority <span className="required">*</span></span>
        <div className="segmented" role="radiogroup" aria-labelledby="priority-label">
          {PRIORITIES.map((priority) => (
            <label key={priority} className={`segmented__option segmented__option--${priority.toLowerCase()} ${values.priority === priority ? "is-selected" : ""}`}>
              <input
                type="radio"
                name="priority"
                value={priority}
                checked={values.priority === priority}
                onChange={() => setField("priority", priority)}
              />
              {priority}
            </label>
          ))}
        </div>
        <p className="field__error">{fieldError("priority")}</p>
      </div>

      <div className="field-row">
        <div className={`field ${fieldError("dueDate") ? "has-error" : ""}`}>
          <label htmlFor="dueDate" className="field__label">Due date <span className="required">*</span></label>
          <input
            id="dueDate"
            type="date"
            className="field__input"
            value={values.dueDate}
            onChange={(event) => setField("dueDate", event.target.value)}
            onBlur={() => markTouched("dueDate")}
            aria-invalid={Boolean(fieldError("dueDate"))}
          />
          <p className="field__error">{fieldError("dueDate")}</p>
        </div>

        <div className="field">
          <label htmlFor="status" className="field__label">Status</label>
          <select
            id="status"
            className="field__input"
            value={values.status}
            onChange={(event) => setField("status", event.target.value)}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <p className="field__error">{fieldError("status")}</p>
        </div>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting && <span className="spinner spinner--sm spinner--light" />}
          {submitting ? (isEdit ? "Saving…" : "Adding…") : isEdit ? "Save changes" : "Add task"}
        </button>
      </div>
    </form>
  );
}
