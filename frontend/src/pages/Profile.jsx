import DashboardLayout from '../components/layout/DashboardLayout'
import useAuth from '../hooks/useAuth'
import { getUserInitials } from '../utils/formatters'

function Profile() {
  const { user } = useAuth()
  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : ''
  const joined = user?.created_at
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(user.created_at))
    : 'Not available'

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Your account details.</p>
        </div>
      </div>

      <section className="dashboard-panel profile-panel" aria-labelledby="profile-title">
        <div className="profile-identity">
          <span className="profile-avatar" aria-hidden="true">{getUserInitials(user)}</span>
          <div>
            <h2 id="profile-title">{user?.name}</h2>
            <span className="status-badge status-open">{roleLabel}</span>
          </div>
        </div>
        <dl className="account-overview-details">
          <div><dt>Email</dt><dd>{user?.email}</dd></div>
          <div><dt>Role</dt><dd>{roleLabel}</dd></div>
          <div><dt>Member since</dt><dd>{joined}</dd></div>
        </dl>
      </section>

      <p className="preview-banner">Trust score, badges and playing-time stats are coming in a later sprint.</p>
    </DashboardLayout>
  )
}

export default Profile
