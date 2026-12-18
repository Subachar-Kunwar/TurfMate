import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import Logo from '../ui/Logo'
import Container from './Container'

function Navbar() {
  const { user } = useAuth()

  return (
    <header className="site-navbar">
      <Container className="site-navbar-inner">
        <Logo />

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