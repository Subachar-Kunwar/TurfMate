import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import AuthLoading from './AuthLoading'

// Only for logged-in users. Pass `roles` to also restrict by role (RBAC), e.g.
// <ProtectedRoute roles={['organizer', 'admin']}>...</ProtectedRoute>
function ProtectedRoute({ children, roles }) {
  const { isCheckingAuth, user } = useAuth()

  if (isCheckingAuth) {
    return <AuthLoading />
  }

  if (!user) {
    return <Navigate replace to="/login" />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate replace to="/dashboard" />
  }

  return children
}

export default ProtectedRoute
