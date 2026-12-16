import { apiRequest } from './client'

export function getGames({ search, status, mine } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (status) params.set('status', status)
  if (mine) params.set('mine', 'true')
  const query = params.toString()
  return apiRequest(`/api/games${query ? `?${query}` : ''}`)
}

export function getGame(id) {
  return apiRequest(`/api/games/${id}`)
}

export function createGame(game) {
  return apiRequest('/api/games', { method: 'POST', body: game })
}

export function updateGame(id, game) {
  return apiRequest(`/api/games/${id}`, { method: 'PUT', body: game })
}

export function deleteGame(id) {
  return apiRequest(`/api/games/${id}`, { method: 'DELETE' })
}
