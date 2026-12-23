import { useState } from 'react'
import { updateProfile } from '../../api/profile'
import useAuth from '../../hooks/useAuth'
import { validateProfileName } from '../../utils/validators'
import Input from '../ui/Input'
import './profile.css'

// Form for editing the display name. The email is shown but cannot change.
function ProfileDetailsForm() {
  const { user, updateUser } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ type: '', text: '' })
  const [isSaving, setIsSaving] = useState(false)

  // Validates, saves the new name and updates the shared user.
  async function handleSubmit(event) {
    event.preventDefault()
    setMessage({ type: '', text: '' })

    const validationErrors = validateProfileName({ name })
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSaving(true)
    try {
      const result = await updateProfile({ name: name.trim() })
      updateUser({ name: result.user.name })
      setName(result.user.name)
      setMessage({ type: 'success', text: 'Your name has been updated.' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Could not save your name.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="profile-form" noValidate onSubmit={handleSubmit}>
      <Input
        error={errors.name}
        label="Full name"
        maxLength={100}
        name="name"
        onChange={(event) => {
          setName(event.target.value)
          setErrors({})
        }}
        type="text"
        value={name}
      />

      <Input disabled label="Email" name="email" readOnly type="email" value={user?.email ?? ''} />

      {message.text && (
        <p
          className={`profile-message is-${message.type}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}

      <button className="button-primary" disabled={isSaving} type="submit">
        {isSaving ? 'Saving...' : 'Save changes'}
      </button>
    </form>
  )
}

export default ProfileDetailsForm
