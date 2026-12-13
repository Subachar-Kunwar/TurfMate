import { Link } from 'react-router-dom'
import Container from '../layout/Container'

function CallToAction() {
  return (
    <section className="lp-cta">
      <Container>
        <h2>Next game, sorted.</h2>
        <p>Set up your squad in under a minute.</p>
        <Link className="site-btn site-btn-amber" to="/register">
          Create your account
        </Link>
      </Container>
    </section>
  )
}

export default CallToAction
