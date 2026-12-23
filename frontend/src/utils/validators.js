const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const registerRoles = new Set(['organizer', 'player', 'substitute'])

export const gameStatuses = ['open', 'closed', 'completed', 'cancelled']

// Every validator returns an object of { fieldName: 'message' }.
// An empty object means the form is valid.

export function validateLogin({ email, password }) {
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

// Checks the "edit my name" form.
export function validateProfileName({ name }) {
  const errors = {}
  const trimmedName = name.trim()

  if (trimmedName.length < 2) {
    errors.name = 'Enter a name with at least 2 characters.'
  } else if (trimmedName.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.'
  }

  return errors
}

// Checks the "change my password" form. The new password follows the same
// rules as registration and must differ from the current one.
export function validatePasswordChange({ currentPassword, newPassword, confirmPassword }) {
  const errors = {}

  if (!currentPassword) {
    errors.currentPassword = 'Enter your current password.'
  }

  if (newPassword.length < 8) {
    errors.newPassword = 'New password must be at least 8 characters.'
  } else if (newPassword.length > 72) {
    errors.newPassword = 'New password must be 72 characters or fewer.'
  } else if (!/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    errors.newPassword = 'New password must contain at least one letter and one number.'
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from the current one.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.'
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return errors
}

// Image rules shared with the backend: JPG, PNG or WebP, at most 2 MB.
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp']
export const maxImageBytes = 2 * 1024 * 1024

// Returns an error message for a chosen image file, or '' when it is fine.
export function validateImageFile(file) {
  if (!file) {
    return 'Choose an image first.'
  }
  if (!imageTypes.includes(file.type)) {
    return 'Only JPG, PNG or WebP images are allowed.'
  }
  if (file.size > maxImageBytes) {
    return 'Image is too large. The maximum size is 2 MB.'
  }
  return ''
}
