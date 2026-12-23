import { useState } from "react";
import { describeDueDate } from "../utils/taskUtils.js";
import { CalendarIcon, CheckIcon, CopyIcon, EditIcon, TrashIcon } from "./Icons.jsx";

export default function TaskCard({ task, onToggle, onEdit, onDelete, onDuplicate }) {
  const [toggling, setToggling] = useState(false);
  const isDone = task.status === "Done";
  const due = describeDueDate(task);

  async function handleToggle() {
    setToggling(true);
    try {
      await onToggle(task);
    } finally {
      setToggling(false);
    }
  }

  return (
    <article className={`task-card priority-${task.priority.toLowerCase()} ${isDone ? "is-done" : ""}`}>
      <div className="task-card__top">
        <button
          type="button"
          className={`toggle ${isDone ? "is-checked" : ""}`}
          onClick={handleToggle}
          disabled={toggling}
          aria-label={isDone ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as done`}
          title={isDone ? "Mark as pending" : "Mark as done"}
        >
          {toggling ? <span className="spinner spinner--sm" /> : <CheckIcon width={14} height={14} />}
        </button>

        <div className="task-card__body">
          <h3 className="task-card__title">{task.title}</h3>
          {task.description ? (
            <p className="task-card__description">{task.description}</p>
          ) : (
            <p className="task-card__description is-empty">No description</p>
          )}
        </div>
      </div>

      <div className="task-card__meta">
        <span className={`badge badge--${task.priority.toLowerCase()}`}>
          <span className="badge__dot" />
          {task.priority} priority
        </span>
        <span className={`badge badge--status-${task.status.toLowerCase()}`}>{task.status}</span>
      </div>

      <div className="task-card__footer">
        <span className={`due due--${due.tone}`} title={due.formatted}>
          <CalendarIcon width={15} height={15} />
          <span>
            {due.formatted} · <strong>{due.relative}</strong>
          </span>
        </span>
        <div className="task-card__actions">
          <button type="button" className="icon-btn" onClick={() => onDuplicate(task)} aria-label={`Duplicate "${task.title}"`} title="Duplicate">
            <CopyIcon width={16} height={16} />
          </button>
          <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label={`Edit "${task.title}"`} title="Edit">
            <EditIcon width={16} height={16} />
          </button>
          <button type="button" className="icon-btn icon-btn--danger" onClick={() => onDelete(task)} aria-label={`Delete "${task.title}"`} title="Delete">
            <TrashIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
