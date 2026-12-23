import { Navigate, useNavigate } from 'react-router-dom'
import Logo from '../components/ui/Logo'
import AvatarUploader from '../components/profile/AvatarUploader'
import useAuth from '../hooks/useAuth'
import '../components/profile/profile.css'

// Shown right after login to anyone (except admins) who has no profile photo.
// Once the upload succeeds the user has a photo, and this page sends them
// on to the dashboard automatically.
function PhotoSetup() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  // Nothing to do here for admins or for people who already have a photo.
  if (user?.role === 'admin' || user?.avatar_path) {
    return <Navigate replace to="/dashboard" />
  }

  // Lets the user leave without uploading (they are asked again next login).
  async function handleSignOut() {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <main className="photo-setup">
      <section aria-labelledby="photo-setup-title" className="photo-setup-panel">
        <Logo to="/" />
        <h1 id="photo-setup-title">Add your profile photo</h1>
        <p>
          Your teammates and organizer need to recognise you. Upload a clear photo of yourself to
          continue.
        </p>
        <AvatarUploader />
        <div className="photo-setup-footer">
          <button onClick={handleSignOut} type="button">Sign out</button>
        </div>
      </section>
    </main>
  )
}

export default PhotoSetup
