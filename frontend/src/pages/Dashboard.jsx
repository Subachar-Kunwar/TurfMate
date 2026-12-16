import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getGames } from '../api/games'
import DashboardLayout from '../components/layout/DashboardLayout'
import Icon from '../components/ui/Icon'
import useAuth from '../hooks/useAuth'
import { formatDate, formatTime } from '../utils/formatters'

function Dashboard() {
  const { user } = useAuth()
  const [state, setState] = useState({ loaded: false, games: [], error: '' })

  useEffect(() => {
    let active = true

    getGames({ status: 'open' })
      .then(({ games }) => active && setState({ loaded: true, games, error: '' }))
      .catch((error) => active && setState({ loaded: true, games: [], error: error.message }))

    return () => {
      active = false
    }
  }, [])

  const today = new Date().toLocaleDateString('en-CA')
  const nextGame = state.games.find((game) => game.game_date >= today)
  const canManage = user?.role === 'organizer' || user?.role === 'admin'

  const createdAt = user?.created_at ? new Date(user.created_at) : null
  const createdAtLabel =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(createdAt)
      : 'Not available'
  const roleLabel = user?.role
    ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}`
    : 'Not available'

  return (
    <DashboardLayout>
      <section aria-labelledby="next-match-title" className="next-match-card">
        <div className="match-details">
          <p className="eyebrow">Next match</p>
          {!state.loaded && <h1 id="next-match-title">Loading...</h1>}
          {state.loaded && state.error && <h1 id="next-match-title">Could not load games</h1>}
          {state.loaded && !state.error && !nextGame && (
            <>
              <h1 id="next-match-title">No upcoming games</h1>
              <p className="match-location">
                {canManage ? 'Create a game to get your squad together.' : 'Your organizer has not scheduled a game yet.'}
              </p>
            </>
          )}
          {nextGame && (
            <>
              <h1 id="next-match-title">
                {formatDate(nextGame.game_date)} · {formatTime(nextGame.game_time)}
              </h1>
              <p className="match-location">
                <Icon name="pin" />
                {nextGame.venue}
              </p>
              <p className="match-location">
                {nextGame.title} · organised by {nextGame.organizer_name} · up to {nextGame.max_players} players
              </p>
              <p className="match-price">Rs. {nextGame.cost_per_player} per player</p>
            </>
          )}
        </div>
        <div className="match-actions">
          <Link className="button-light" to="/games">
            {canManage ? 'Manage Games' : 'View Games'}
          </Link>
        </div>
      </section>

      <div className="dashboard-panels">
        <section aria-labelledby="activity-title" className="dashboard-panel activity-panel">
          <h2 id="activity-title">Live Activity</h2>
          <p className="dashboard-empty-state">No activity yet.</p>
        </section>

        <section aria-labelledby="payments-title" className="dashboard-panel payment-panel">
          <h2 id="payments-title">Payment Health</h2>
          <p className="dashboard-empty-state">No payment data yet.</p>
        </section>

        <section aria-labelledby="account-overview-title" className="dashboard-panel account-overview-panel">
          <h2 id="account-overview-title">Account Overview</h2>
          <dl className="account-overview-details">
            <div>
              <dt>Name</dt>
              <dd>{user?.name || 'Not available'}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{roleLabel}</dd>
            </div>
            <div>
              <dt>Account created</dt>
              <dd>
                <time dateTime={createdAt && !Number.isNaN(createdAt.getTime()) ? user.created_at : undefined}>
                  {createdAtLabel}
                </time>
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default Dashboard
