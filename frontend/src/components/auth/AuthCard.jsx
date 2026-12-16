import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Input from '../ui/Input'
import PasswordInput from '../ui/PasswordInput'
import useAuth from '../../hooks/useAuth'
import { validateLogin, validateRegistration } from '../../utils/validators'

const registerRoles = ['Organizer', 'Player', 'Substitute']
const loginRoles = [...registerRoles, 'Admin']

function AuthCard({ mode = 'login' }) {
  const isRegister = mode === 'register'
  const { authError, login, register } = useAuth()
  const roles = isRegister ? registerRoles : loginRoles
  const navigate = useNavigate()
  const [role, setRole] = useState(isRegister ? 'Player' : 'Organizer')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [notice, setNotice] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setNotice(null)

    const form = event.currentTarget
    const formData = new FormData(form)
    const name = String(formData.get('name') ?? '')
    const email = String(formData.get('email') ?? '')
    const selectedRole = role.toLowerCase()

    const errors = isRegister
      ? validateRegistration({
          acceptedTerms,
          confirmPassword,
          email,
          name,
          password,
          role: selectedRole,
        })
      : validateLogin({ email, password, role: selectedRole })

    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }

    const credentials = {
      email: email.trim(),
      password,
    }

    setIsSubmitting(true)

    try {
      if (isRegister) {
        const result = await register({
          ...credentials,
          name: name.trim(),
          role: selectedRole,
        })
        form.reset()
        setPassword('')
        setConfirmPassword('')
        setAcceptedTerms(false)
        setNotice({
          message: `${result.message}. You can now log in.`,
          type: 'success',
        })
      } else {
        await login({ ...credentials, role: selectedRole })
        navigate('/dashboard', { replace: true })
      }
    } catch (error) {
      setNotice({
        message:
          error instanceof Error
            ? error.message
            : 'Authentication request failed.',
        type: 'error',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className={isRegister ? 'register-card' : ''}>
      <header className="auth-heading">
        <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
        <p>
          {isRegister
            ? 'Join your squad in under a minute'
            : 'Log in to manage your weekly game'}
        </p>
      </header>

      <form
        className={`auth-form${isRegister ? ' register-form' : ''}`}
        noValidate
        onSubmit={handleSubmit}
      >
        <fieldset className="role-picker">
          <legend>{isRegister ? 'I’m joining as' : 'Log in as'}</legend>
          <div className={`role-options${roles.length > 3 ? ' is-four' : ''}`}>
            {roles.map((option) => (
              <Button
                aria-pressed={role === option}
                className={role === option ? 'is-selected' : ''}
                key={option}
                onClick={() => {
                  setRole(option)
                  setFieldErrors((current) => ({ ...current, role: undefined }))
                }}
                type="button"
                variant="role"
              >
                {option}
              </Button>
            ))}
          </div>
          {fieldErrors.role && (
            <span className="field-error" role="alert">{fieldErrors.role}</span>
          )}
        </fieldset>

        {isRegister && (
          <Input
            autoComplete="name"
            icon={
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="3.5" />
                <path d="M5 20v-1.5a7 7 0 0 1 14 0V20z" />
              </svg>
            }
            error={fieldErrors.name}
            label="Full name"
            maxLength={100}
            name="name"
            placeholder="Ramesh Thapa"
            type="text"
          />
        )}

        <Input
          autoComplete="email"
          icon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m4 7 8 6 8-6" />
            </svg>
          }
          error={fieldErrors.email}
          label="Email"
          maxLength={255}
          name="email"
          placeholder="you@example.com"
          type="email"
        />

        <PasswordInput
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          error={fieldErrors.password}
          label="Password"
          maxLength={isRegister ? 72 : undefined}
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          placeholder={isRegister ? 'At least 8 characters' : '••••••••'}
          value={password}
        />

        {isRegister ? (
          <>
            <PasswordInput
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
              label="Confirm password"
              name="confirmPassword"
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Re-enter your password"
              value={confirmPassword}
            />

            <label className="terms-row">
              <input
                checked={acceptedTerms}
                name="terms"
                onChange={(event) => setAcceptedTerms(event.target.checked)}
                type="checkbox"
              />
              <span>
                I agree to the{' '}
                <Link state={{ from: '/register' }} to="/terms">
                  Terms
                </Link>{' '}
                &amp;{' '}
                <Link state={{ from: '/register' }} to="/terms#data">
                  Privacy Policy
                </Link>
              </span>
            </label>
            {fieldErrors.terms && (
              <span className="field-error terms-error" role="alert">{fieldErrors.terms}</span>
            )}
          </>
        ) : (
          <div className="forgot-row">
            <a href="#forgot-password">Forgot password?</a>
          </div>
        )}

        <Button disabled={isSubmitting} type="submit">
          {isSubmitting
            ? isRegister
              ? 'Creating account...'
              : 'Logging in...'
            : isRegister
              ? 'Create Account'
              : 'Log In'}
        </Button>

        {(notice || authError) && (
          <Alert variant={notice?.type === 'success' ? 'success' : 'error'}>
            {notice?.message ?? `Authentication service error: ${authError}`}
          </Alert>
        )}

        <p className="signup-prompt">
          {isRegister ? (
            <>
              Already have an account? <Link to="/login">Log in</Link>
            </>
          ) : (
            <>
              New here? <Link to="/register">Create an account</Link>
            </>
          )}
        </p>
      </form>
    </Card>
  )
}

export default AuthCard
