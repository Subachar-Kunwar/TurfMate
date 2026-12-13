function Alert({ variant = 'error', children }) {
  return (
    <p
      className={`form-notice${variant === 'success' ? ' is-success' : ''}`}
      role={variant === 'success' ? 'status' : 'alert'}
    >
      {children}
    </p>
  )
}

export default Alert
