import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import Container from './Container'

function Navbar() {
  const { user } = useAuth()

  return (
    <header className="site-navbar">
      <Container className="site-navbar-inner">
        <Link aria-label="TurfMate home" className="dashboard-brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span className="brand-name">
            Turf<span>Mate</span>
          </span>
        </Link>

        <nav aria-label="Main" className="site-nav-links">
          <a href="/#features">Features</a>
          <Link to="/terms">Terms</Link>
          {user ? (
            <Link className="site-btn site-btn-solid" to="/dashboard">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link className="site-btn site-btn-solid" to="/register">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </Container>
    </header>
  )
}

export default Navbar
