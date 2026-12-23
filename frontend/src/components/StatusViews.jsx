import { AlertIcon, CheckIcon, CloseIcon, RefreshIcon } from "./Icons.jsx";

export function LoadingState() {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="spinner" />
      <p>Loading…</p>
      <div className="task-grid">
        {[0, 1, 2].map((key) => (
          <div key={key} className="skeleton-card">
            <div className="skeleton skeleton--title" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line short" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <div className="error-state__icon"><AlertIcon width={28} height={28} /></div>
      <h2 className="error-state__title">We couldn't load your tasks</h2>
      <p className="error-state__text">{message}</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        <RefreshIcon width={16} height={16} />
        Try again
      </button>
    </div>
  );
}

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div key={toast.id} className={`toast toast--${toast.type}`} role="status" aria-live="polite">
      {toast.type === "error" ? <AlertIcon width={18} height={18} /> : <CheckIcon width={18} height={18} />}
      <span>{toast.message}</span>
      <button type="button" className="toast__close" onClick={onDismiss} aria-label="Dismiss notification">
        <CloseIcon width={14} height={14} />
      </button>
    </div>
  );
}
