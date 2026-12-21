import useAuth from '../hooks/useAuth'
import AdminDashboard from './AdminDashboard'
import OrganizerDashboard from './OrganizerDashboard'
import PlayerDashboard from './PlayerDashboard'
import SubstituteDashboard from './SubstituteDashboard'

// /dashboard shows a different page for each role.
function Dashboard() {
  const { user } = useAuth()

  switch (user?.role) {
    case 'admin':
      return <AdminDashboard />
    case 'organizer':
      return <OrganizerDashboard />
    case 'substitute':
      return <SubstituteDashboard />
    default:
      return <PlayerDashboard />
  }
}

export default Dashboard
