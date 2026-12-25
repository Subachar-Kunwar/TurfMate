import { apiRequest } from './client'

// Lists venues, optionally filtered by a search on name or address.
export function getVenues({ search } = {}) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ''
  return apiRequest(`/api/venues${query}`)
}

// Creates a venue (admin only).
export function createVenue(venue) {
  return apiRequest('/api/venues', { method: 'POST', body: venue })
}

// Updates the text details of a venue (admin only).
export function updateVenue(id, venue) {
  return apiRequest(`/api/venues/${id}`, { method: 'PUT', body: venue })
}

// Deletes a venue and its photo (admin only).
export function deleteVenue(id) {
  return apiRequest(`/api/venues/${id}`, { method: 'DELETE' })
}

// Uploads or replaces the venue photo. The backend expects the file in a
// form field named "image".
export function uploadVenueImage(id, file) {
  const formData = new FormData()
  formData.append('image', file)
  return apiRequest(`/api/venues/${id}/image`, { method: 'PUT', body: formData })
}

// Removes the venue photo.
export function removeVenueImage(id) {
  return apiRequest(`/api/venues/${id}/image`, { method: 'DELETE' })
}
