import { formatDate, formatTime } from '../../utils/formatters'
import './roleDashboard.css'

function GameList({ games, emptyText, limit = 5 }) {
  if (games.length === 0) {
    return <p className="dashboard-empty-state">{emptyText}</p>
  }

  return (
    <ul className="game-list">
      {games.slice(0, limit).map((game) => (
        <li className="game-list-item" key={game.id}>
          <div>
            <strong>{game.title}</strong>
            <span>
              {formatDate(game.game_date)} · {formatTime(game.game_time)} · {game.venue}
            </span>
          </div>
          <span className={`status-badge status-${game.status}`}>{game.status}</span>
        </li>
      ))}
    </ul>
  )
}

export default GameList
