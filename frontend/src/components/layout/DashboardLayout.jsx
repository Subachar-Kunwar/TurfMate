import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import turfMateLogo from '../../assets/turfmate-logo.png'
import useAuth from '../../hooks/useAuth'
import { getUserInitials } from '../../utils/formatters'
import Icon from '../ui/Icon'
import './dashboard.css'

// `roles` limits who sees a link (matches the route-level RBAC in AppRoutes).
const navigation = [
  { label: 'Home', icon: 'home', to: '/dashboard' },
  { label: 'Games', icon: 'calendar', to: '/games' },
  { label: 'Payments', icon: 'card', to: '/payments' },
  { label: 'Players', icon: 'players', to: '/players', roles: ['organizer', 'admin'] },
  { label: 'Profile', icon: 'profile', to: '/profile' },
]

function DashboardLayout({ children }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout() {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : 'Unable to sign out. Please try again.',
      )
      setIsLoggingOut(false)
    }
  }

  const visibleLinks = navigation.filter(
    (item) => !item.roles || item.roles.includes(user?.role),
  )

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <Link aria-label="TurfMate home" className="dashboard-brand dashboard-header-brand" to="/dashboard">
          <img alt="TurfMate" src={turfMateLogo} />
        </Link>
        <div className="dashboard-header-actions">
          <button
            aria-label="Notifications"
            className="notification-button"
            disabled
            title="Notifications are coming soon"
            type="button"
          >
            <Icon name="bell" />
            <span className="notification-dot" />
          </button>
          <Link
            aria-label={`Profile of ${user?.name ?? 'user'}`}
            className="user-avatar"
            title="Your profile"
            to="/profile"
          >
            {getUserInitials(user)}
          </Link>
        </div>
      </header>

      <div className="dashboard-shell">
        <aside aria-label="Main navigation" className="dashboard-sidebar">
          <nav>
            {visibleLinks.map((item) => (
              <NavLink
                className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}
                key={item.to}
                to={item.to}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </NavLink>
            ))}
            <button
              className="sidebar-link sidebar-signout"
              disabled={isLoggingOut}
              onClick={handleLogout}
              type="button"
            >
              <Icon name="logout" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </nav>
        </aside>

        <main className="dashboard-content">
          {logoutError && <p className="dashboard-alert" role="alert">{logoutError}</p>}
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
