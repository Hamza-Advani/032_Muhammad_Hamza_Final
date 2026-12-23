import { isOverdue } from "../utils/taskUtils.js";

export default function DashboardStats({ tasks }) {
  const total = tasks.length;
  const pending = tasks.filter((task) => task.status === "Pending").length;
  const done = total - pending;
  const overdue = tasks.filter(isOverdue).length;
  const progress = total ? Math.round((done / total) * 100) : 0;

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
    </section>
  );
}
