function Input({ label, icon, className = '', ...inputProps }) {
  return (
    <label className={`field${className ? ` ${className}` : ''}`}>
      <span className="field-label">{label}</span>
      <span className="input-wrap">
        <input {...inputProps} />
        {icon}
      </span>
    </label>
  )
}

export default Input
