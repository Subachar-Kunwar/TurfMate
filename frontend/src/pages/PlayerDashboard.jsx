import GameList from '../components/dashboard/GameList'
import NextMatchCard from '../components/dashboard/NextMatchCard'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import DashboardLayout from '../components/layout/DashboardLayout'
import useAuth from '../hooks/useAuth'
import useGames from '../hooks/useGames'
import { getUpcomingGames } from '../utils/gameHelpers'
import '../components/dashboard/roleDashboard.css'

// Dashboard shown to players: the next game, upcoming games and the games
// the player has said they are IN for.
function PlayerDashboard() {
  const { user } = useAuth()
  const { games, error, isLoading } = useGames({ status: 'open' })

  // Games that are still ahead, and the ones this player confirmed.
  const upcoming = getUpcomingGames(games)
  const confirmed = upcoming.filter((game) => game.my_status === 'in')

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
          <h2 id="game-day-title">Games I am in</h2>
          <GameList
            emptyText="You have not confirmed a game yet. Open Games and choose I'm in."
            games={confirmed}
          />
        </section>
      </div>
    </DashboardLayout>
  )
}

export default PlayerDashboard