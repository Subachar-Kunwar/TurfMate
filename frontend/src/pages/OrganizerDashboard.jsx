import { Link } from 'react-router-dom'
import GameList from '../components/dashboard/GameList'
import NextMatchCard from '../components/dashboard/NextMatchCard'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import DashboardLayout from '../components/layout/DashboardLayout'
import useAuth from '../hooks/useAuth'
import useGames from '../hooks/useGames'
import { countByStatus, getUpcomingGames } from '../utils/gameHelpers'
import '../components/dashboard/roleDashboard.css'

function OrganizerDashboard() {
  const { user } = useAuth()
  const { games, error, isLoading } = useGames({ mine: true })

  const upcoming = getUpcomingGames(games)
  const nextGame = upcoming.find((game) => game.status === 'open') ?? upcoming[0]
  const value = (number) => (isLoading || error ? '–' : number)

  return (
    <DashboardLayout>
      <WelcomeBanner user={user} />

      <div className="stat-grid">
        <div className="stat-card"><span>My games</span><strong>{value(games.length)}</strong></div>
        <div className="stat-card"><span>Open</span><strong className="is-good">{value(countByStatus(games, 'open'))}</strong></div>
        <div className="stat-card"><span>Upcoming</span><strong>{value(upcoming.length)}</strong></div>
        <div className="stat-card"><span>Completed</span><strong>{value(countByStatus(games, 'completed'))}</strong></div>
      </div>

      <NextMatchCard
        actionLabel="Manage Games"
        actionTo="/games"
        emptyText="Create a game to get your squad together."
        error={error}
        game={nextGame}
        isLoading={isLoading}
      />

      <div className="dashboard-panels">
        <section aria-labelledby="my-upcoming-title" className="dashboard-panel">
          <h2 id="my-upcoming-title">My upcoming games</h2>
          <GameList emptyText="You have no upcoming games." games={upcoming} />
        </section>

        <section aria-labelledby="quick-actions-title" className="dashboard-panel">
          <h2 id="quick-actions-title">Quick actions</h2>
          <ul className="quick-links">
            <li><Link to="/games">Create or edit a game</Link></li>
            <li><Link to="/players">View players</Link></li>
            <li><Link to="/payments">Check payments</Link></li>
          </ul>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default OrganizerDashboard
