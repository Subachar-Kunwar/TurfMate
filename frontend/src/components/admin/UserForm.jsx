import { useState } from 'react'
import { allRoles, validateUserForm } from '../../utils/validators'
import Alert from '../ui/Alert'
import Input from '../ui/Input'
import PasswordInput from '../ui/PasswordInput'
import '../ui/controls.css'
import '../ui/modal.css'
import './admin.css'

// Form used by admins to add a new user or edit an existing one.
// `user` is null when adding. `isSelf` is true when the admin is editing
// their own account (their role cannot be changed).
function UserForm({ user, isSelf = false, onSubmit, onCancel }) {
  const isNew = !user

  const [values, setValues] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    password: '',
    role: user?.role ?? 'player',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Updates one field and clears its error while the user types.
  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  // Validates, then hands the cleaned values to the page to save.
  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const validationErrors = validateUserForm(values, { isNew })
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(
        isNew
          ? { ...values, name: values.name.trim(), email: values.email.trim() }
          : { name: values.name.trim(), role: values.role },
      )
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not save the user.')
      setIsSubmitting(false)
    }
  }

  return (
    <form className="modal-form" noValidate onSubmit={handleSubmit}>
      <h2>{isNew ? 'Add user' : 'Edit user'}</h2>

      <Input error={errors.name} label="Full name" maxLength={100} name="name" onChange={handleChange} type="text" value={values.name} />

      {/* The email can only be set when the account is created. */}
      <Input disabled={!isNew} error={errors.email} label="Email" name="email" onChange={handleChange} type="email" value={values.email} />

      {isNew && (
        <PasswordInput autoComplete="new-password" error={errors.password} label="Password" name="password" onChange={handleChange} value={values.password} />
      )}

      <label className={`field${errors.role ? ' has-error' : ''}`}>
        <span className="field-label">Role</span>
        <select className="plain-select" disabled={isSelf} name="role" onChange={handleChange} value={values.role}>
          {allRoles.map((role) => (
            <option key={role} value={role}>
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </option>
          ))}
        </select>
        {isSelf && <span className="field-hint">You cannot change your own role.</span>}
        {errors.role && <span className="field-error" role="alert">{errors.role}</span>}
      </label>

      {serverError && <Alert>{serverError}</Alert>}

      <div className="form-actions">
        <button className="button-secondary" disabled={isSubmitting} onClick={onCancel} type="button">
          Cancel
        </button>
        <button className="button-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Saving...' : isNew ? 'Add user' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default UserForm
