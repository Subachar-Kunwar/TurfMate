import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import Avatar from '../ui/Avatar'
import Icon from '../ui/Icon'
import Logo from '../ui/Logo'
import './dashboard.css'

// Sidebar links. `roles` limits who sees a link (it matches the
// route-level RBAC in AppRoutes).
const navigation = [
  { label: 'Home', icon: 'home', to: '/dashboard' },
  { label: 'Games', icon: 'calendar', to: '/games' },
  { label: 'Venues', icon: 'pin', to: '/venues' },
  { label: 'Payments', icon: 'card', to: '/payments' },
  { label: 'Players', icon: 'players', to: '/players', roles: ['organizer', 'admin'] },
  { label: 'Users', icon: 'users', to: '/admin/users', roles: ['admin'] },
  { label: 'Profile', icon: 'profile', to: '/profile' },
]

// Page frame for every logged-in page: header, sidebar and content area.
function DashboardLayout({ children }) {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Signs the user out and returns to the landing page.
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

  // Only show the sidebar links this role is allowed to open.
  const visibleLinks = navigation.filter(
    (item) => !item.roles || item.roles.includes(user?.role),
  )

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <Logo to="/dashboard" />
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
          {/* The user's photo links to the profile page. */}
          <Link
            aria-label={`Profile of ${user?.name ?? 'user'}`}
            className="header-avatar-link"
            title="Your profile"
            to="/profile"
          >
            <Avatar size="sm" user={user} />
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
