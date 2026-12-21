import GameList from '../components/dashboard/GameList'
import NextMatchCard from '../components/dashboard/NextMatchCard'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import DashboardLayout from '../components/layout/DashboardLayout'
import useAuth from '../hooks/useAuth'
import useGames from '../hooks/useGames'
import { getUpcomingGames } from '../utils/gameHelpers'
import '../components/dashboard/roleDashboard.css'

function SubstituteDashboard() {
  const { user } = useAuth()
  const { games, error, isLoading } = useGames({ status: 'open' })

  const upcoming = getUpcomingGames(games)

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
        <section aria-labelledby="invitations-title" className="dashboard-panel">
          <h2 id="invitations-title">Substitute invitations</h2>
          <p className="dashboard-empty-state">
            No invitations right now. You'll see them here when a player drops out.
          </p>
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
