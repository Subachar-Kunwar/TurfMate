import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import * as authApi from '../api/auth'
import AuthContext from './auth-context'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authError, setAuthError] = useState('')
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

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
        if (active && error.status !== 401) {
          setAuthError(error.message)
        }
      })
      .finally(() => {
        if (active) {
          setIsCheckingAuth(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const result = await authApi.login(credentials)
    setUser(result.user)
    setAuthError('')
    return result
  }, [])

  const register = useCallback(async (details) => {
    const result = await authApi.register(details)
    setAuthError('')
    return result
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout()
    setUser(null)
    setAuthError('')
  }, [])

  const value = useMemo(
    () => ({
      authError,
      isCheckingAuth,
      login,
      logout,
      register,
      user,
    }),
    [authError, isCheckingAuth, login, logout, register, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
