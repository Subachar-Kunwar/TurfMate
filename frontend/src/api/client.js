const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''
const baseUrl = configuredBaseUrl.replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest(path, { body, headers, ...options } = {}) {
  let response
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    const reason = error instanceof Error ? `: ${error.message}` : ''
    throw new ApiError(`Unable to reach the authentication server${reason}`, 0)
  }

  if (response.status === 204) {
    return null
  }

  const responseText = await response.text()
  let data

  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      if (!response.ok) {
        throw new ApiError(
          response.status >= 500
            ? 'The authentication server is unavailable. Please try again.'
            : `Request failed with status ${response.status}`,
          response.status,
        )
      }

      throw new ApiError('The authentication server returned an invalid response.', response.status)
    }
  } else if (response.ok) {
    throw new ApiError('The authentication server returned an empty response.', response.status)
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message ||
        (response.status >= 500
          ? 'The authentication server is unavailable. Please try again.'
          : `Request failed with status ${response.status}`),
      response.status,
    )
  }

  return data
}
