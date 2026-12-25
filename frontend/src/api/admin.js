import { apiRequest } from './client'

// Numbers for the admin dashboard (users per role, games per status).
export function getAdminStats() {
  return apiRequest('/api/admin/stats')
}

// Newest users first. Used by the "recent users" table on the dashboard.
export function getAdminUsers(limit = 50) {
  return apiRequest(`/api/admin/users?limit=${limit}`)
}

// Lists users with optional search text and role filter (Manage Users page).
export function getUsers({ search, role, limit = 100 } = {}) {
  const params = new URLSearchParams({ limit: String(limit) })
  if (search) params.set('search', search)
  if (role) params.set('role', role)
  return apiRequest(`/api/admin/users?${params.toString()}`)
}

// Creates an account with any role.
export function createUser(user) {
  return apiRequest('/api/admin/users', { method: 'POST', body: user })
}

// Changes a user's name and/or role.
export function updateUser(id, changes) {
  return apiRequest(`/api/admin/users/${id}`, { method: 'PATCH', body: changes })
}

// Deletes a user (and their games).
export function deleteUser(id) {
  return apiRequest(`/api/admin/users/${id}`, { method: 'DELETE' })
}
