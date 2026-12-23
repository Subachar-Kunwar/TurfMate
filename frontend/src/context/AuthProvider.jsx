import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import * as authApi from '../api/auth'
import AuthContext from './AuthContext'

// Holds the logged-in user for the whole app and exposes login, logout,
// register and updateUser through AuthContext.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authError, setAuthError] = useState('')
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  // On first load, ask the server whether the cookie still identifies a user.
  useEffect(() => {
    let active = true

    authApi
      .getCurrentUser()
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser)
        }
      })
      .catch((error) => {
        // 401 simply means "not logged in", which is not an error to show.
        if (active && error.status !== 401) {
          setAuthError(error.message)
        }
      })
      .finally(() => {
        if (active) {
          setIsCheckingAuth(false)
        }
      })

    // Ignore the result if the component unmounted in the meantime.
    return () => {
      active = false
    }
  }, [])

  // Logs in and remembers the returned user.
  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials)
    setUser(result.user)
    setAuthError('')
    return result
  }, [])

  // Creates an account (the user still has to log in afterwards).
  const register = useCallback(async (details) => {
    const result = await authApi.register(details)
    setAuthError('')
    return result
  }, [])

  // Logs out and forgets the user.
  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
    setAuthError('')
  }, [])

  // Merges changed fields (new name, new photo path) into the current user
  // so every page shows the update without another request.
  const updateUser = useCallback((changes) => {
    setUser((current) => (current ? { ...current, ...changes } : current))
  }, [])

  // Memoised so components only re-render when something really changed.
  const value = useMemo(
    () => ({
      authError,
      isCheckingAuth,
      login,
      logout,
      register,
      updateUser,
      user,
    }),
    [authError, isCheckingAuth, login, logout, register, updateUser, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
