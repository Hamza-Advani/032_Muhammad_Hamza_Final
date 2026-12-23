import { CheckAllIcon, DownloadIcon, TrashIcon } from "./Icons.jsx";

/** Actions that work on several tasks at once. */
export default function BulkActions({ visibleCount, pendingVisible, doneCount, busy, onExport, onCompleteAll, onClearCompleted }) {
  return (
    <div className="bulk" role="group" aria-label="Bulk actions">
      <span className="bulk__info">
        Showing <strong>{visibleCount}</strong> task{visibleCount === 1 ? "" : "s"}
      </span>
      <div className="bulk__actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={onExport} disabled={!visibleCount}>
          <DownloadIcon width={16} height={16} />
          Export CSV
        </button>
        <button type="button" className="btn btn--ghost btn--sm" onClick={onCompleteAll} disabled={busy || !pendingVisible}>
          <CheckAllIcon width={16} height={16} />
          Mark shown as done{pendingVisible ? ` (${pendingVisible})` : ""}
        </button>
        <button type="button" className="btn btn--ghost btn--sm btn--danger-text" onClick={onClearCompleted} disabled={busy || !doneCount}>
          <TrashIcon width={16} height={16} />
          Clear completed{doneCount ? ` (${doneCount})` : ""}
        </button>
      </div>
    </div>
  );
}
