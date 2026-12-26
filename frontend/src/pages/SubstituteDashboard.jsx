import GameList from '../components/dashboard/GameList'
import NextMatchCard from '../components/dashboard/NextMatchCard'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import DashboardLayout from '../components/layout/DashboardLayout'
import useAuth from '../hooks/useAuth'
import useGames from '../hooks/useGames'
import { getUpcomingGames } from '../utils/gameHelpers'
import '../components/dashboard/roleDashboard.css'

// Dashboard shown to substitutes: a game they may cover, upcoming games and
// the games they have said they are available for.
function SubstituteDashboard() {
  const { user } = useAuth()
  const { games, error, isLoading } = useGames({ status: 'open' })

  // Games that are still ahead, and the ones this substitute confirmed.
  const upcoming = getUpcomingGames(games)
  const confirmed = upcoming.filter((game) => game.my_status === 'in')

  return (
    <DashboardLayout>
      <WelcomeBanner user={user} />

      <NextMatchCard
        actionLabel="View Games"
        actionTo="/games"
        eyebrow="Game you may cover"
        emptyText="No games to cover right now."
        error={error}
        game={upcoming[0]}
        isLoading={isLoading}
      />

      <div className="dashboard-panels">
        <section aria-labelledby="sub-available-title" className="dashboard-panel">
          <h2 id="sub-available-title">Games I am available for</h2>
          <GameList
            emptyText="You have not confirmed a game yet. Open Games and choose I'm in."
            games={confirmed}
          />
        </section>

        <section aria-labelledby="sub-upcoming-title" className="dashboard-panel">
          <h2 id="sub-upcoming-title">Upcoming games</h2>
          <GameList emptyText="No upcoming games yet." games={upcoming} />
        </section>
      </div>
    </DashboardLayout>
  )
}

export default SubstituteDashboard