import { useState } from 'react'

function PasswordInput({ label, ...inputProps }) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        <input {...inputProps} type={isVisible ? 'text' : 'password'} />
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
    </label>
  )
}

export default PasswordInput
