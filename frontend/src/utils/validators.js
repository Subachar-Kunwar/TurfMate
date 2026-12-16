const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const registerRoles = new Set(['organizer', 'player', 'substitute'])
const loginRoles = new Set([...registerRoles, 'admin'])

export const gameStatuses = ['open', 'closed', 'completed', 'cancelled']

// Every validator returns an object of { fieldName: 'message' }.
// An empty object means the form is valid.

export function validateLogin({ email, password, role }) {
  const errors = {}
  const trimmedEmail = email.trim()

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!password) {
    errors.password = 'Password is required.'
  }

  if (!loginRoles.has(role)) {
    errors.role = 'Select the role you registered with.'
  }

  return errors
}

export function validateRegistration({
  confirmPassword,
  email,
  name,
  password,
  role,
  acceptedTerms,
}) {
  const errors = {}
  const trimmedName = name.trim()
  const trimmedEmail = email.trim()

  if (trimmedName.length < 2) {
    errors.name = 'Enter a name with at least 2 characters.'
  } else if (trimmedName.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.'
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required.'
  } else if (trimmedEmail.length > 255 || !emailPattern.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  } else if (password.length > 72) {
    errors.password = 'Password must be 72 characters or fewer.'
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Password must contain at least one letter and one number.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!registerRoles.has(role)) {
    errors.role = 'Choose a supported account type.'
  }

  if (!acceptedTerms) {
    errors.terms = 'You must accept the Terms and Privacy Policy.'
  }

  return errors
}

export function validateGame(values, { isNew = false } = {}) {
  const errors = {}
  const title = values.title.trim()
  const venue = values.venue.trim()

  if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters.'
  } else if (title.length > 120) {
    errors.title = 'Title must be 120 characters or fewer.'
  }

  if (venue.length < 2) {
    errors.venue = 'Venue must be at least 2 characters.'
  } else if (venue.length > 150) {
    errors.venue = 'Venue must be 150 characters or fewer.'
  }

  if (!values.game_date) {
    errors.game_date = 'Pick a date.'
  } else if (isNew && values.game_date < new Date().toLocaleDateString('en-CA')) {
    errors.game_date = 'Game date cannot be in the past.'
  }

  if (!values.game_time) {
    errors.game_time = 'Pick a time.'
  }

  const maxPlayers = Number(values.max_players)
  if (!Number.isInteger(maxPlayers) || maxPlayers < 2 || maxPlayers > 30) {
    errors.max_players = 'Enter a whole number between 2 and 30.'
  }

  const cost = Number(values.cost_per_player)
  if (values.cost_per_player === '' || !Number.isFinite(cost) || cost < 0 || cost > 100000) {
    errors.cost_per_player = 'Enter an amount between 0 and 100000.'
  }

  if (!gameStatuses.includes(values.status)) {
    errors.status = 'Choose a valid status.'
  }

  if (values.notes.length > 500) {
    errors.notes = 'Notes must be 500 characters or fewer.'
  }

  return errors
}
