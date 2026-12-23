import TaskCard from "./TaskCard.jsx";
import { ClipboardIcon, SearchIcon } from "./Icons.jsx";

export default function TaskList({ tasks, hasAnyTasks, onToggle, onEdit, onDelete, onDuplicate, onAddTask, onClearFilters }) {
  if (!hasAnyTasks) {
    return (
      <div className="empty">
        <div className="empty__icon"><ClipboardIcon width={28} height={28} /></div>
        <h2 className="empty__title">No tasks yet</h2>
        <p className="empty__text">Add your first task to start tracking assignments, quizzes and deadlines.</p>
        <button type="button" className="btn btn--primary" onClick={onAddTask}>Add your first task</button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty">
        <div className="empty__icon"><SearchIcon width={28} height={28} /></div>
        <h2 className="empty__title">No matching tasks</h2>
        <p className="empty__text">Try a different search term or status filter.</p>
        <button type="button" className="btn btn--ghost" onClick={onClearFilters}>Clear search and filters</button>
      </div>
    );
  }

  return (
    <div className="task-grid">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete}
              onDuplicate={onDuplicate} />
      ))}
    </div>
  );
}
