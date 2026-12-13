function Container({ children, className = '' }) {
  return (
    <div className={`site-container${className ? ` ${className}` : ''}`}>
      {children}
    </div>
  )
}

export default Container