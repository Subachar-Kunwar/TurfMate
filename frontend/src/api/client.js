// Base address of the API. Empty means "same site", which works because
// the Vite dev server forwards /api to the backend.
const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''
const baseUrl = configuredBaseUrl.replace(/\/$/, '')

// Error type thrown for every failed request, carrying the HTTP status.
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

// Sends a request to the backend and returns the parsed JSON.
// - A plain object body is sent as JSON.
// - A FormData body (file uploads) is sent as-is so the browser can set
//   the multipart header and boundary itself.
export async function apiRequest(path, { body, headers, ...options } = {}) {
  let response

  // True when we are uploading a file with FormData.
  const isFormData = body instanceof FormData

  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        // Only JSON bodies need the JSON content type.
        ...(body === undefined || isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    })
  } catch (error) {
    // The request never reached the server (offline, server stopped, ...).
    const reason = error instanceof Error ? `: ${error.message}` : ''
    throw new ApiError(`Unable to reach the server${reason}`, 0)
  }

  // "No content" responses have nothing to parse.
  if (response.status === 204) {
    return null
  }

  const responseText = await response.text()
  let data

  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      // The server sent something that is not JSON.
      if (!response.ok) {
        throw new ApiError(
          response.status >= 500
            ? 'The server is unavailable. Please try again.'
            : `Request failed with status ${response.status}`,
          response.status,
        )
      }

      throw new ApiError('The server returned an invalid response.', response.status)
    }
  } else if (response.ok) {
    throw new ApiError('The server returned an empty response.', response.status)
  }

  // Turn error responses into a thrown ApiError with the server's message.
  if (!response.ok) {
    throw new ApiError(
      data?.message ||
        (response.status >= 500
          ? 'The server is unavailable. Please try again.'
          : `Request failed with status ${response.status}`),
      response.status,
    )
  }

  return data
}
