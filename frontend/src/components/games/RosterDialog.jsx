import { useEffect, useState } from 'react'
import { getRoster } from '../../api/games'
import Avatar from '../ui/Avatar'
import Modal from '../ui/Modal'
import RoleBadge from '../ui/RoleBadge'
import '../ui/modal.css'

// Dialog listing who is IN for a game. The organizer and admins also see
// who answered OUT. The server decides what each role may see.
function RosterDialog({ game, onClose }) {
  const [result, setResult] = useState({ gameId: null, roster: [], counts: null, error: '' })
  const isLoading = result.gameId !== game.id

  // Load the roster when the dialog opens.
  useEffect(() => {
    let active = true

    getRoster(game.id)
      .then(({ roster, counts }) => active && setResult({ gameId: game.id, roster, counts, error: '' }))
      .catch((error) => active && setResult({ gameId: game.id, roster: [], counts: null, error: error.message }))

    return () => {
      active = false
    }
  }, [game.id])

  return (
    <Modal label="Roster" onClose={onClose}>
      <div className="modal-form">
        <h2>Roster</h2>
        <p>{game.title}</p>

        {isLoading && <p role="status">Loading roster...</p>}
        {!isLoading && result.error && <p className="profile-message is-error" role="alert">{result.error}</p>}
        {!isLoading && !result.error && result.roster.length === 0 && (
          <p>No one has answered yet.</p>
        )}

        {/* One row per player: photo, name, role and answer. */}
        {!isLoading && result.roster.length > 0 && (
          <ul className="roster-list">
            {result.roster.map((entry) => (
              <li className="roster-item" key={entry.user_id}>
                <Avatar size="sm" user={entry} />
                <div className="roster-name">
                  <strong>{entry.name}</strong>
                  <RoleBadge role={entry.role} />
                </div>
                <span className={`roster-status is-${entry.status}`}>{entry.status === 'in' ? 'IN' : 'OUT'}</span>
              </li>
            ))}
          </ul>
        )}

        {!isLoading && result.counts && (
          <p className="roster-summary">
            {result.counts.in} in
            {result.counts.out !== null ? `, ${result.counts.out} out` : ''}
            {` of ${game.max_players} places`}
          </p>
        )}

        <div className="form-actions">
          <button className="button-secondary" onClick={onClose} type="button">Close</button>
        </div>
      </div>
    </Modal>
  )
}

export default RosterDialog