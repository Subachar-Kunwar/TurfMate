import { apiRequest } from './client'

// Uploads a new profile photo. The backend expects the file in a form
// field named "avatar".
export function uploadAvatar(file) {
  const formData = new FormData()
  formData.append('avatar', file)
  return apiRequest('/api/profile/avatar', { method: 'PUT', body: formData })
}

// Removes the profile photo (only admins are allowed to do this).
export function removeAvatar() {
  return apiRequest('/api/profile/avatar', { method: 'DELETE' })
}

// Changes the display name of the logged-in user.
export function updateProfile(details) {
  return apiRequest('/api/profile', { method: 'PATCH', body: details })
}

// Changes the password of the logged-in user.
export function changePassword(details) {
  return apiRequest('/api/profile/password', { method: 'PUT', body: details })
}
