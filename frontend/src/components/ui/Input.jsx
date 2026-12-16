function Input({ label, icon, error, className = '', ...inputProps }) {
  return (
    <label className={`field${error ? ' has-error' : ''}${className ? ` ${className}` : ''}`}>
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        <input aria-invalid={error ? 'true' : undefined} {...inputProps} />
        {icon}
      </span>
      {error && <span className="field-error" role="alert">{error}</span>}
    </label>
  )
}

export default Input
