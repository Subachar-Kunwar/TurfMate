const variantClasses = {
  primary: 'submit-button',
  role: 'role-option',
}

function Button({ variant = 'primary', className = '', ...buttonProps }) {
  const variantClass = variantClasses[variant] ?? variantClasses.primary
  const classes = [variantClass, className].filter(Boolean).join(' ')

  return <button className={classes} {...buttonProps} />
}

export default Button
