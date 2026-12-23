import { getFirstName } from '../../utils/formatters'
import Avatar from '../ui/Avatar'
import './roleDashboard.css'

// Role label and one-line description shown in the welcome banner.
const roleInfo = {
  admin: {
    label: 'Admin',
    text: 'You oversee TurfMate: users, games and activity across the platform.',
  },
  organizer: {
    label: 'Organizer',
    text: 'Create and manage your futsal games and keep your squad organised.',
  },
  player: {
    label: 'Player',
    text: 'See upcoming games and get ready to play.',
  },
  substitute: {
    label: 'Substitute',
    text: "Stay ready. You'll be called when a player drops out.",
  },
}

// Greeting at the top of every role dashboard: photo, first name, role.
function WelcomeBanner({ user }) {
  const info = roleInfo[user?.role] ?? { label: '', text: '' }

  return (
    <section aria-labelledby="welcome-title" className="welcome-banner">
      <Avatar size="md" user={user} />
      <div className="welcome-text">
        <h1 id="welcome-title">Welcome back, {getFirstName(user)}!</h1>
        <p>{info.text}</p>
      </div>
      {info.label && <span className="welcome-role">{info.label}</span>}
    </section>
  )
}

export default WelcomeBanner
