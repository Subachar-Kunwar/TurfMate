function Card({ className = '', children }) {
  return <div className={`auth-card ${className}`.trim()}>{children}</div>
}

export default Card
