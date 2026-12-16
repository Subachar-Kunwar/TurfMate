import { formatDate, formatTime } from '../../utils/formatters'
import Icon from '../ui/Icon'

function GameCard({ game, canModify, onEdit, onDelete }) {
  return (
    <article className="game-card">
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
          <Icon name="players" />
          Up to {game.max_players} players · Rs. {game.cost_per_player} each
        </li>
      </ul>

      {game.notes && <p className="game-card-notes">{game.notes}</p>}

      <footer className="game-card-footer">
        <span>By {game.organizer_name}</span>
        {canModify && (
          <div className="game-card-actions">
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
          </div>
        )}
      </footer>
    </article>
  )
}

export default GameCard
