import { useState } from 'react'
import Modal from './Modal'
import './modal.css'

// Asks "are you sure?" before a destructive action.
// `onConfirm` may be async; the dialog shows a busy state and any error.
function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onCancel }) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  // Runs the action and reports failures inside the dialog.
  async function handleConfirm() {
    setError('')
    setIsBusy(true)
    try {
      await onConfirm()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong.')
      setIsBusy(false)
    }
  }

  return (
    <Modal label={title} onClose={() => !isBusy && onCancel()}>
      <div className="modal-form">
        <h2>{title}</h2>
        <p>{message}</p>
        {error && <p className="profile-message is-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="button-secondary" disabled={isBusy} onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="button-danger" disabled={isBusy} onClick={handleConfirm} type="button">
            {isBusy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
