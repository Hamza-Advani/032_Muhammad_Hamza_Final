import { describeDueDate, isOverdue } from "../utils/taskUtils.js";
import { CalendarIcon } from "./Icons.jsx";

export default function DashboardStats({ tasks, onOpenTask }) {
  const total = tasks.length;
  const pending = tasks.filter((task) => task.status === "Pending").length;
  const done = total - pending;
  const overdue = tasks.filter(isOverdue).length;
  const progress = total ? Math.round((done / total) * 100) : 0;

  const nextUp = tasks
    .filter((task) => task.status === "Pending")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const nextDue = nextUp && describeDueDate(nextUp);

  const stats = [
    { label: "Pending tasks", value: pending, tone: "pending", hint: "Still to do" },
    { label: "Completed", value: done, tone: "done", hint: `${progress}% of all tasks` },
    { label: "Total tasks", value: total, tone: "total", hint: "Across all statuses" },
    { label: "Overdue", value: overdue, tone: "overdue", hint: overdue ? "Needs attention" : "Nothing late" },
  ];

  return (
    <section className="stats" aria-label="Task summary">
      <div className="stats__grid">
        {stats.map((stat) => (
          <article key={stat.label} className={`stat stat--${stat.tone}`}>
            <p className="stat__label">{stat.label}</p>
            <p className="stat__value" data-testid={`stat-${stat.tone}`}>{stat.value}</p>
            <p className="stat__hint">{stat.hint}</p>
          </article>
        ))}
      </div>
      <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Completion">
        <div className="progress__bar" style={{ width: `${progress}%` }} />
      </div>
      {nextUp && (
        <button type="button" className={`next-up next-up--${nextDue.tone}`} onClick={() => onOpenTask?.(nextUp)}>
          <span className="next-up__icon"><CalendarIcon /></span>
          <span className="next-up__text">
            <span className="next-up__label">Up next</span>
            <span className="next-up__title">{nextUp.title}</span>
          </span>
          <span className="next-up__due">{nextDue.relative} · {nextDue.formatted}</span>
        </button>
      )}
    </section>
  );
}
