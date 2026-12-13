import { Link } from 'react-router-dom'
import Container from './Container'

function Footer() {
  return (
    <footer className="site-footer">
      <Container className="site-footer-inner">
        <p>&copy; {new Date().getFullYear()} TurfMate. Play. Split. Settle.</p>
        <Link to="/terms">Terms &amp; Conditions</Link>
      </Container>
    </footer>
  )
}

export default Footer