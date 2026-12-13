import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import Home from '../pages/Home'
import Landing from '../pages/Landing'
import Login from '../pages/Login'
import NotFound from '../pages/NotFound'
import Register from '../pages/Register'
import TermsAndConditions from '../pages/TermsAndConditions'

function AuthLoading() {
  return (
    <main className="auth-loading" role="status">
      Checking your session...
    </main>
  )
}

function GuestRoute({ children }) {
  const { isCheckingAuth, user } = useAuth()

  if (isCheckingAuth) {
    return <AuthLoading />
  }

  return user ? <Navigate replace to="/dashboard" /> : children
}

function ProtectedRoute({ children }) {
  const { isCheckingAuth, user } = useAuth()

  if (isCheckingAuth) {
    return <AuthLoading />
  }

  return user ? children : <Navigate replace to="/login" />
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route path="/welcome" element={<Navigate replace to="/" />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
