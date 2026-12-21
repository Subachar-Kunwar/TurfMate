import GameList from '../components/dashboard/GameList'
import NextMatchCard from '../components/dashboard/NextMatchCard'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import DashboardLayout from '../components/layout/DashboardLayout'
import useAuth from '../hooks/useAuth'
import useGames from '../hooks/useGames'
import { getUpcomingGames } from '../utils/gameHelpers'
import '../components/dashboard/roleDashboard.css'

function PlayerDashboard() {
  const { user } = useAuth()
  const { games, error, isLoading } = useGames({ status: 'open' })

  const upcoming = getUpcomingGames(games)

  return (
    <DashboardLayout>
      <WelcomeBanner user={user} />

      <NextMatchCard
        actionLabel="View Games"
        actionTo="/games"
        emptyText="Your organizer has not scheduled a game yet."
        error={error}
        game={upcoming[0]}
        isLoading={isLoading}
      />

      <div className="dashboard-panels">
        <section aria-labelledby="player-upcoming-title" className="dashboard-panel">
          <h2 id="player-upcoming-title">Upcoming games</h2>
          <GameList emptyText="No upcoming games yet." games={upcoming} />
        </section>

        <section aria-labelledby="game-day-title" className="dashboard-panel">
          <h2 id="game-day-title">Your game day</h2>
          <p className="dashboard-empty-state">
            One-tap IN/OUT confirmation and payment tracking are coming soon.
          </p>
        </section>
      </div>
    </DashboardLayout>
  )
}

export default PlayerDashboard
