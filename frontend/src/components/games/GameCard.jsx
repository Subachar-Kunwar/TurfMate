import { formatDate, formatTime } from '../../utils/formatters'
import { uploadUrl } from '../../utils/urls'
import Icon from '../ui/Icon'
import CourtPlaceholder from '../venues/CourtPlaceholder'
import ConfirmationBar from './ConfirmationBar'

// One game shown as a card: venue photo, details, who is IN, and the
// buttons each role is allowed to use.
function GameCard({ game, role, canModify, onEdit, onDelete, onGameChange, onShowRoster }) {
  // The venue photo, or a drawn court when the game has no venue photo.
  const photo = uploadUrl(game.venue_image_path)

  return (
    <article className="game-card">
      <div className="game-card-media">
        {photo ? <img alt={`${game.venue} court`} src={photo} /> : <CourtPlaceholder />}
      </div>

      <div className="game-card-body">
        <header className="game-card-header">
          <h2>{game.title}</h2>
          <span className={`status-badge status-${game.status}`}>{game.status}</span>
        </header>

        <ul className="game-card-meta">
          <li>
            <Icon name="calendar" />
            {formatDate(game.game_date)} · {formatTime(game.game_time)}
          </li>
          <li>
            <Icon name="pin" />
            {game.venue}
          </li>
          <li>
            <Icon name="card" />
            Rs. {game.cost_per_player} per player
          </li>
        </ul>

        {game.notes && <p className="game-card-notes">{game.notes}</p>}

        {/* Progress and the I'm in / I'm out buttons. */}
        <ConfirmationBar game={game} onGameChange={onGameChange} role={role} />

        <footer className="game-card-footer">
          <span>By {game.organizer_name}</span>
          <div className="game-card-actions">
            <button className="roster-button" onClick={() => onShowRoster(game)} type="button">
              Roster
            </button>
            {canModify && (
              <>
                <button aria-label={`Edit ${game.title}`} onClick={() => onEdit(game)} type="button">
                  <Icon name="edit" />
                </button>
                <button
                  aria-label={`Delete ${game.title}`}
                  className="is-danger"
                  onClick={() => onDelete(game)}
                  type="button"
                >
                  <Icon name="trash" />
                </button>
              </>
            )}
          </div>
        </footer>
      </div>
    </article>
  )
}

export default GameCard