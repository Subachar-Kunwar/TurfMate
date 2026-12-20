import { apiRequest } from './client'

export function getAdminStats() {
  return apiRequest('/api/admin/stats')
}

export function getAdminUsers(limit = 50) {
  return apiRequest(`/api/admin/users?limit=${limit}`)
}
