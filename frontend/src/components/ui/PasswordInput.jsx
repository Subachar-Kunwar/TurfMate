import { useState } from 'react'

function PasswordInput({ label, error, ...inputProps }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <label className={`field${error ? ' has-error' : ''}`}>
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        <input
          aria-invalid={error ? 'true' : undefined}
          {...inputProps}
          type={isVisible ? 'text' : 'password'}
        />
        <button
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          className="password-toggle"
          onClick={() => setIsVisible((visible) => !visible)}
          type="button"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6z" />
            <circle cx="12" cy="12" r="2.7" />
          </svg>
        </button>
      </span>
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  )
}

export default PasswordInput
