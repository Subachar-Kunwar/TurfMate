import { Navigate } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Forbidden from '../pages/Forbidden'
import AuthLoading from './AuthLoading'

// Only for logged-in users. Pass `roles` to also restrict by role (RBAC), e.g.
// <ProtectedRoute roles={['organizer', 'admin']}>...</ProtectedRoute>
// Everyone except admins must have a profile photo; those without one are
// sent to /setup-photo first. The photo page itself passes allowWithoutPhoto.
function ProtectedRoute({ children, roles, allowWithoutPhoto = false }) {
  const { isCheckingAuth, user } = useAuth()

  // Wait until we know whether a session exists.
  if (isCheckingAuth) {
    return <AuthLoading />
  }

  // Not logged in: go to the login page.
  if (!user) {
    return <Navigate replace to="/login" />
  }

  // Logged in but missing the required profile photo.
  const needsPhoto = user.role !== 'admin' && !user.avatar_path
  if (needsPhoto && !allowWithoutPhoto) {
    return <Navigate replace to="/setup-photo" />
  }

  // Logged in but the role is not allowed on this page: show the 403 page.
  if (roles && !roles.includes(user.role)) {
    return <Forbidden />
  }

  return children
}

export default ProtectedRoute