import { useEffect } from 'react'
import './modal.css'

// Simple dialog. Closes on Escape or a click on the dark backdrop.
function Modal({ children, label, onClose }) {
  // Listen for the Escape key while the dialog is open.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div aria-label={label} aria-modal="true" className="modal-panel" role="dialog">
        {children}
      </div>
    </div>
  )
}

export default Modal
