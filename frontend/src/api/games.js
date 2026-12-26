import { apiRequest } from './client'

// Lists games. Every game also carries confirmed_count (how many players
// are IN) and my_status (the logged-in user's own answer, if any).
export function getGames({ search, status, mine } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (status) params.set('status', status)
  if (mine) params.set('mine', 'true')
  const query = params.toString()
  return apiRequest(`/api/games${query ? `?${query}` : ''}`)
}

// Loads one game by id.
export function getGame(id) {
  return apiRequest(`/api/games/${id}`)
}

// Creates a game (organizer or admin).
export function createGame(game) {
  return apiRequest('/api/games', { method: 'POST', body: game })
}

// Updates a game (its organizer or an admin).
export function updateGame(id, game) {
  return apiRequest(`/api/games/${id}`, { method: 'PUT', body: game })
}

// Deletes a game (its organizer or an admin).
export function deleteGame(id) {
  return apiRequest(`/api/games/${id}`, { method: 'DELETE' })
}

// Saves the logged-in player's answer for a game: status is 'in' or 'out'.
// Returns the game with fresh counts.
export function confirmGame(id, status) {
  return apiRequest(`/api/games/${id}/confirmation`, { method: 'PUT', body: { status } })
}

// Withdraws the logged-in player's answer. Returns the game with fresh counts.
export function withdrawConfirmation(id) {
  return apiRequest(`/api/games/${id}/confirmation`, { method: 'DELETE' })
}

// Loads who is IN (and, for the organizer and admins, who is OUT).
export function getRoster(id) {
  return apiRequest(`/api/games/${id}/roster`)
}