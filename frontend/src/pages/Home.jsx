import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import turfMateLogo from '../assets/turfmate-logo.png'
import useAuth from '../hooks/useAuth'

const activities = []
const payments = []

const navigation = [
  { label: 'Home', icon: 'home', active: true },
  { label: 'My Games', icon: 'calendar' },
  { label: 'Payments', icon: 'card' },
  { label: 'Players', icon: 'players' },
  { label: 'Profile', icon: 'profile' },
]

function Icon({ name, ...props }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-7h6v7" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    card: <><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="M2.5 10h19M6 15h4" /></>,
    players: <><path d="M16 20v-1.5a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4V20M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 4.2a4 4 0 0 1 0 7.6M20 20v-1.5a4 4 0 0 0-2.7-3.8" /></>,
    profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.1" /></>,
  }

  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      {...props}
    >
      {paths[name]}
    </svg>
  )
}

function getUserInitials(user) {
  const nameParts = user?.name?.trim().split(/\s+/).filter(Boolean) ?? []
  if (nameParts.length > 0) {
    return nameParts.slice(0, 2).map((part) => part[0].toUpperCase()).join('')
  }

  const emailName = user?.email?.split('@')[0] ?? ''
  const emailParts = emailName.split(/[._-]+/).filter(Boolean)
  return emailParts.slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?'
}

function Home() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const initials = getUserInitials(user)
  const createdAt = user?.created_at ? new Date(user.created_at) : null
  const createdAtLabel =
    createdAt && !Number.isNaN(createdAt.getTime())
      ? new Intl.DateTimeFormat(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }).format(createdAt)
      : 'Not available'
  const roleLabel = user?.role
    ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}`
    : 'Not available'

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
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <Link
          aria-label="TurfMate home"
          className="dashboard-brand dashboard-header-brand"
          to="/dashboard"
        >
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
          <button
            aria-label={`Sign out ${user?.name ?? ''}`}
            className="user-avatar"
            disabled={isLoggingOut}
            onClick={handleLogout}
            title={isLoggingOut ? 'Signing out...' : 'Sign out'}
            type="button"
          >
            {initials}
          </button>
        </div>
      </header>

      <div className="dashboard-shell">
        <aside aria-label="Main navigation" className="dashboard-sidebar">
          <nav>
            {navigation.map((item) => (
              item.active ? (
                <Link
                  aria-current="page"
                  className="sidebar-link is-active"
                  key={item.label}
                  to="/dashboard"
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              ) : (
                <button
                  className="sidebar-link"
                  disabled
                  key={item.label}
                  title={`${item.label} is coming soon`}
                  type="button"
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </button>
              )
            ))}
          </nav>
        </aside>

        <main className="dashboard-content">
          {logoutError && <p className="dashboard-alert" role="alert">{logoutError}</p>}
          <section aria-labelledby="next-match-title" className="next-match-card">
            <div className="match-details">
              <p className="eyebrow">Next match</p>
              <h1 id="next-match-title">Saturday · 7:00 AM</h1>
              <p className="match-location">
                <Icon name="pin" />
                KickOff Futsal, Baluwatar
              </p>
              <div aria-label="10 of 12 players confirmed" className="player-avatars">
                {['RT', 'ST', 'BK', 'HD', 'AN', 'DP', 'KR', 'NB', 'PR', 'SN'].map((player) => (
                  <span key={player}>{player}</span>
                ))}
                <span className="player-empty">—</span>
                <span className="player-empty">—</span>
              </div>
              <div className="match-confirmation">
                <strong>10 of 12 confirmed</strong>
                <div className="confirmation-progress">
                  <span />
                </div>
                <span className="confirmation-percent">83%</span>
              </div>
              <p className="match-price">Rs. 150 per player</p>
            </div>
            <div className="match-actions">
              <button className="button-light" disabled title="Game details are coming soon" type="button">
                View Game
              </button>
              <button className="button-outline" disabled title="Game editing is coming soon" type="button">
                Edit Game
              </button>
            </div>
          </section>

          <div className="dashboard-panels">
            <section aria-labelledby="activity-title" className="dashboard-panel activity-panel">
              <h2 id="activity-title">Live Activity</h2>
              <ul className="activity-list">
                {activities.map((activity) => (
                  <li className="activity-item" key={`${activity.message}-${activity.time}`}>
                    <span className={`activity-dot ${activity.color}`} />
                    <span className="activity-message">{activity.message}</span>
                    <time>{activity.time}</time>
                  </li>
                ))}
              </ul>
              {activities.length === 0 && (
                <p className="dashboard-empty-state">No activity yet.</p>
              )}
            </section>

            <section aria-labelledby="payments-title" className="dashboard-panel payment-panel">
              <h2 id="payments-title">Payment Health</h2>
              {payments.length > 0 ? (
                <>
                  <ul className="payment-list">
                    {payments.map((payment) => (
                      <li key={payment.status}>
                        <span className={`payment-status ${payment.status}`}>
                          <Icon name={payment.icon} />
                        </span>
                        <span>{payment.label}</span>
                      </li>
                    ))}
                  </ul>
                  <button className="reminder-button" type="button">
                    Send Reminders
                  </button>
                </>
              ) : (
                <p className="dashboard-empty-state">No payment data yet.</p>
              )}
            </section>

            <section
              aria-labelledby="account-overview-title"
              className="dashboard-panel account-overview-panel"
            >
              <h2 id="account-overview-title">Account Overview</h2>
              <dl className="account-overview-details">
                <div>
                  <dt>Name</dt>
                  <dd>{user?.name || 'Not available'}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{roleLabel}</dd>
                </div>
                <div>
                  <dt>Account created</dt>
                  <dd>
                    <time
                      dateTime={
                        createdAt && !Number.isNaN(createdAt.getTime())
                          ? user.created_at
                          : undefined
                      }
                    >
                      {createdAtLabel}
                    </time>
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Home