const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const supportedRoles = new Set(['organizer', 'player', 'substitute'])

export function validateRegistration({
  confirmPassword,
  email,
  name,
  password,
  role,
}) {
  const trimmedName = name.trim()

  if (trimmedName.length < 2) {
    return 'Enter a name with at least 2 characters.'
  }

  if (trimmedName.length > 100) {
    return 'Name must be 100 characters or fewer.'
  }

  if (email.length > 255 || !emailPattern.test(email)) {
    return 'Enter a valid email address.'
  }

  if (password.length < 8 || password.length > 72) {
    return 'Password must be between 8 and 72 characters.'
  }

  if (password !== confirmPassword) {
    return 'Passwords do not match.'
  }

  if (!supportedRoles.has(role)) {
    return 'Choose a supported account type.'
  }

  return null
}
