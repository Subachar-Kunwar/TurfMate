import { apiRequest } from './client'

export function login(credentials) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: credentials,
  })
}

export function register(details) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: details,
  })
}

export function logout() {
  return apiRequest('/api/auth/logout', { method: 'POST' })
}

export function getCurrentUser() {
  return apiRequest('/api/auth/me')
}
