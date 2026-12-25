import './roleBadge.css'

// Shows a role (admin, organizer, player, substitute) as a coloured pill.
function RoleBadge({ role }) {
  return <span className={`role-badge role-${role}`}>{role}</span>
}

export default RoleBadge
