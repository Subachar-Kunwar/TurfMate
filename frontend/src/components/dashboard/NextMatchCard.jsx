import { Link } from 'react-router-dom'
import { formatDate, formatTime } from '../../utils/formatters'
import Icon from '../ui/Icon'
import './roleDashboard.css'

function NextMatchCard({
  game,
  isLoading,
  error,
  eyebrow = 'Next match',
  emptyText = 'No upcoming games yet.',
  actionLabel,
  actionTo,
}) {
  return (
    <section aria-labelledby="next-match-title" className="next-match-card">
      <div className="match-details">
        <p className="eyebrow">{eyebrow}</p>
        {isLoading && <h2 id="next-match-title">Loading...</h2>}
        {!isLoading && error && <h2 id="next-match-title">Could not load games</h2>}
        {!isLoading && !error && !game && (
          <>
            <h2 id="next-match-title">No upcoming games</h2>
            <p className="match-location">{emptyText}</p>
          </>
        )}
        {game && (
          <>
            <h2 id="next-match-title">
              {formatDate(game.game_date)} · {formatTime(game.game_time)}
            </h2>
            <p className="match-location">
              <Icon name="pin" />
              {game.venue}
            </p>
            <p className="match-location">
              {game.title} · organised by {game.organizer_name} · up to {game.max_players} players
            </p>
            <p className="match-price">Rs. {game.cost_per_player} per player</p>
          </>
        )}
      </div>
      <div className="match-actions">
        <Link className="button-light" to={actionTo}>
          {actionLabel}
        </Link>
      </div>
    </section>
  )
}

export default NextMatchCard
