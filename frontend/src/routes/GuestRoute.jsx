import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import AuthLoading from './AuthLoading'

// Only for logged-out visitors (login / register). Logged-in users go to the dashboard.
function GuestRoute({ children }) {
  const { isCheckingAuth, user } = useAuth()

  if (isCheckingAuth) {
    return <AuthLoading />
  }

  return user ? <Navigate replace to="/dashboard" /> : children
}

export default GuestRoute
