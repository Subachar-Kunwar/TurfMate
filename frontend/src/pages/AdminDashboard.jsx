import { useEffect, useState } from 'react'
import { getAdminStats, getAdminUsers } from '../api/admin'
import WelcomeBanner from '../components/dashboard/WelcomeBanner'
import DashboardLayout from '../components/layout/DashboardLayout'
import RoleBadge from '../components/ui/RoleBadge'
import useAuth from '../hooks/useAuth'
import '../components/dashboard/roleDashboard.css'

// Turns a date string into a short readable date ("Dec 22, 2026").
function formatJoined(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? ''
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date)
}

// Dashboard shown to admins: platform numbers and the newest users.
function AdminDashboard() {
  const { user } = useAuth()
  const [state, setState] = useState({ loaded: false, stats: null, users: [], error: '' })

  // Load the numbers and the 8 newest users once when the page opens.
  useEffect(() => {
    let active = true

    Promise.all([getAdminStats(), getAdminUsers(8)])
      .then(([stats, { users }]) => active && setState({ loaded: true, stats, users, error: '' }))
      .catch((error) => active && setState({ loaded: true, stats: null, users: [], error: error.message }))

    // Ignore the result if the page was closed before the data arrived.
    return () => {
      active = false
    }
  }, [])

  const { stats, users, error, loaded } = state

  // Shows a dash until the numbers have loaded.
  const value = (number) => (stats ? number : '-')

  return (
    <DashboardLayout>
      <WelcomeBanner user={user} />

      {loaded && error && <p className="dashboard-alert" role="alert">{error}</p>}

      {/* Four headline numbers. */}
      <div className="stat-grid">
        <div className="stat-card"><span>Total users</span><strong>{value(stats?.users.total)}</strong></div>
        <div className="stat-card"><span>Organizers</span><strong>{value(stats?.users.byRole.organizer)}</strong></div>
        <div className="stat-card"><span>Total games</span><strong>{value(stats?.games.total)}</strong></div>
        <div className="stat-card"><span>Open games</span><strong className="is-good">{value(stats?.games.byStatus.open)}</strong></div>
      </div>

      {/* The eight newest accounts. */}
      <section aria-labelledby="recent-users-title" className="dashboard-panel table-panel">
        <h2 id="recent-users-title">Recent users</h2>
        {loaded && !error && users.length === 0 && (
          <p className="dashboard-empty-state">No users yet.</p>
        )}
        {users.length > 0 && (
          <table className="simple-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td><RoleBadge role={item.role} /></td>
                  <td>{formatJoined(item.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </DashboardLayout>
  )
}

export default AdminDashboard
