// game_date arrives as "YYYY-MM-DD" and game_time as "HH:MM" from the API.
export function formatDate(value) {
  if (!value) return ''
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

export function formatTime(value) {
  if (!value) return ''
  const [hours, minutes] = value.split(':').map(Number)
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(2000, 0, 1, hours, minutes),
  )
}

export function getUserInitials(user) {
  const nameParts = user?.name?.trim().split(/\s+/).filter(Boolean) ?? []
  if (nameParts.length > 0) {
    return nameParts.slice(0, 2).map((part) => part[0].toUpperCase()).join('')
  }

  const emailName = user?.email?.split('@')[0] ?? ''
  const emailParts = emailName.split(/[._-]+/).filter(Boolean)
  return emailParts.slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?'
}

// "Subachar Kunwar" -> "Subachar". Falls back to the start of the email.
export function getFirstName(user) {
  const first = user?.name?.trim().split(/\s+/)[0]
  if (first) return first
  return user?.email?.split('@')[0] ?? 'there'
}
