import logo from "../assets/logo.svg";
import { PlusIcon } from "./Icons.jsx";

export default function Header({ onAddTask, pendingCount }) {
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
        <button type="button" className="btn btn--primary" onClick={onAddTask} aria-label="New task">
          <PlusIcon />
          <span>New task</span>
        </button>
      </div>
    </header>
  );
}
