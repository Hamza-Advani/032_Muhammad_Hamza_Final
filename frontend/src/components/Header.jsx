import logo from "../assets/logo.svg";
import { MoonIcon, PlusIcon, SunIcon } from "./Icons.jsx";

export default function Header({ onAddTask, pendingCount, theme, onToggleTheme }) {
  const isDark = theme === "dark";
  return (
    <header className="header">
      <div className="header__inner container">
        <div className="brand">
          <img src={logo} alt="" className="brand__logo" width="40" height="40" />
          <div>
            <h1 className="brand__title">Student Task Tracker</h1>
            <p className="brand__subtitle">
              {pendingCount === null
                ? "Plan, prioritise and finish your coursework"
                : pendingCount === 0
                  ? "You're all caught up"
                  : `${pendingCount} task${pendingCount === 1 ? "" : "s"} waiting for you`}
            </p>
          </div>
        </div>
        <div className="header__actions">
          <button
            type="button"
            className="icon-btn icon-btn--bordered"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
          <button type="button" className="btn btn--primary" onClick={onAddTask} aria-label="New task" title="New task (N)">
            <PlusIcon />
            <span>New task</span>
          </button>
        </div>
      </div>
    </header>
  );
}
