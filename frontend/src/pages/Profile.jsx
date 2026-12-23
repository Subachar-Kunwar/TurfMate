import AvatarUploader from '../components/profile/AvatarUploader'
import ChangePasswordForm from '../components/profile/ChangePasswordForm'
import ProfileDetailsForm from '../components/profile/ProfileDetailsForm'
import DashboardLayout from '../components/layout/DashboardLayout'
import useAuth from '../hooks/useAuth'
import '../components/profile/profile.css'

// "My profile" page: photo, name, password and a few account facts.
function Profile() {
  const { user } = useAuth()

  // Friendly versions of the role and the sign-up date.
  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : ''
  const joined = user?.created_at
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date(user.created_at))
    : 'Not available'

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Profile</h1>
          <p>Manage your photo and account details.</p>
        </div>
      </div>

      <div className="profile-grid">
        <section aria-labelledby="photo-title" className="dashboard-panel profile-card profile-card-wide">
          <h2 id="photo-title">Profile photo</h2>
          <AvatarUploader />
        </section>

        <section aria-labelledby="details-title" className="dashboard-panel profile-card">
          <h2 id="details-title">Your details</h2>
          <ProfileDetailsForm />
          <dl className="account-overview-details">
            <div><dt>Role</dt><dd>{roleLabel}</dd></div>
            <div><dt>Member since</dt><dd>{joined}</dd></div>
          </dl>
        </section>

        <section aria-labelledby="password-title" className="dashboard-panel profile-card">
          <h2 id="password-title">Change password</h2>
          <ChangePasswordForm />
        </section>
      </div>
    </DashboardLayout>
  )
}

export default Profile
