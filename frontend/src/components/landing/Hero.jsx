import { Link } from 'react-router-dom'
import Container from '../layout/Container'
import PitchCard from './PitchCard'

function PitchLines() {
  return (
    <svg aria-hidden="true" className="lp-lines" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 520">
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect height="440" rx="6" width="720" x="40" y="40" />
        <line x1="400" x2="400" y1="40" y2="480" />
        <circle cx="400" cy="260" r="70" />
        <rect height="190" width="110" x="40" y="165" />
        <rect height="190" width="110" x="650" y="165" />
      </g>
    </svg>
  )
}

function Hero() {
  return (
    <section className="lp-hero">
      <PitchLines />
      <Container className="lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow">Weekly futsal, sorted</p>
          <h1>
            Play.
            <br />
            Split.
            <br />
            <span>Settle.</span>
          </h1>
          <p className="lp-lead">
            One place to confirm players, fill empty spots and divide the bill, so
            the only thing left to organize is the game.
          </p>
          <div className="lp-actions">
            <Link className="site-btn site-btn-solid" to="/register">
              Get started
            </Link>
            <Link className="site-btn lp-ghost" to="/login">
              Log in
            </Link>
          </div>
        </div>
        <PitchCard />
      </Container>
    </section>
  )
}

export default Hero
