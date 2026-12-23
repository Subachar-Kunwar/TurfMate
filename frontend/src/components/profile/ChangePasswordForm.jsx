import { useState } from 'react'
import { changePassword } from '../../api/profile'
import { validatePasswordChange } from '../../utils/validators'
import PasswordInput from '../ui/PasswordInput'
import './profile.css'

// Empty values used at the start and after a successful change.
const emptyValues = { currentPassword: '', newPassword: '', confirmPassword: '' }

// Form for changing the account password.
function ChangePasswordForm() {
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState({ type: '', text: '' })
  const [isSaving, setIsSaving] = useState(false)

  // Updates one field and clears its error while the user types.
  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  // Validates, then asks the server to change the password.
  async function handleSubmit(event) {
    event.preventDefault()
    setMessage({ type: '', text: '' })

    const validationErrors = validatePasswordChange(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSaving(true)
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      setValues(emptyValues)
      setMessage({ type: 'success', text: 'Your password has been changed.' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Could not change the password.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form className="profile-form" noValidate onSubmit={handleSubmit}>
      <PasswordInput
        autoComplete="current-password"
        error={errors.currentPassword}
        label="Current password"
        name="currentPassword"
        onChange={handleChange}
        value={values.currentPassword}
      />
      <PasswordInput
        autoComplete="new-password"
        error={errors.newPassword}
        label="New password"
        name="newPassword"
        onChange={handleChange}
        value={values.newPassword}
      />
      <PasswordInput
        autoComplete="new-password"
        error={errors.confirmPassword}
        label="Confirm new password"
        name="confirmPassword"
        onChange={handleChange}
        value={values.confirmPassword}
      />

      {message.text && (
        <p
          className={`profile-message is-${message.type}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}

      <button className="button-primary" disabled={isSaving} type="submit">
        {isSaving ? 'Saving...' : 'Change password'}
      </button>
    </form>
  )
}

export default ChangePasswordForm
