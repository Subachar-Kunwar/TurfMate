import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ManageUsers from '../pages/admin/ManageUsers'
import Dashboard from '../pages/Dashboard'
import Games from '../pages/Games'
import Home from '../pages/Home'
import Login from '../pages/Login'
import NotFound from '../pages/NotFound'
import Payments from '../pages/Payments'
import PhotoSetup from '../pages/PhotoSetup'
import Players from '../pages/Players'
import Profile from '../pages/Profile'
import Register from '../pages/Register'
import Venues from '../pages/Venues'
import TermsAndConditions from '../pages/TermsAndConditions'
import GuestRoute from './GuestRoute'
import ProtectedRoute from './ProtectedRoute'

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/welcome" element={<Navigate replace to="/" />} />

        {/* Guests only */}
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        {/* Any logged-in role */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/games" element={<ProtectedRoute><Games /></ProtectedRoute>} />
        <Route path="/payments" element={<ProtectedRoute><Payments /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/venues" element={<ProtectedRoute><Venues /></ProtectedRoute>} />

        {/* Photo step shown right after the first login */}
        <Route
          path="/setup-photo"
          element={<ProtectedRoute allowWithoutPhoto><PhotoSetup /></ProtectedRoute>}
        />

        {/* Role restricted (RBAC) */}
        <Route
          path="/players"
          element={
            <ProtectedRoute roles={['organizer', 'admin']}>
              <Players />
            </ProtectedRoute>
          }
        />

        {/* Admin only */}
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['admin']}>
              <ManageUsers />
            </ProtectedRoute>
          }
        />

        {/* Anything else */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRoutes
