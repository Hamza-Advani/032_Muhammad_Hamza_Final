import { useState } from "react";
import Modal from "./Modal.jsx";
import { AlertIcon, TrashIcon } from "./Icons.jsx";

export default function ConfirmationModal({ title, message, confirmLabel = "Delete", onConfirm, onCancel }) {
  const [working, setWorking] = useState(false);
  const [error, setError] = useState(null);

  async function handleConfirm() {
    setWorking(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      setError(err.message);
      setWorking(false);
    }
  }

  return (
    <Modal title={title} onClose={working ? () => {} : onCancel} size="sm" labelledBy="confirm-title">
      <div className="confirm">
        <div className="confirm__icon"><TrashIcon width={22} height={22} /></div>
        <p className="confirm__message">{message}</p>
        {error && (
          <div className="alert alert--error" role="alert">
            <AlertIcon width={18} height={18} />
            <span>{error}</span>
          </div>
        )}
        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={working}>Cancel</button>
          <button type="button" className="btn btn--danger" onClick={handleConfirm} disabled={working}>
            {working && <span className="spinner spinner--sm spinner--light" />}
            {working ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
