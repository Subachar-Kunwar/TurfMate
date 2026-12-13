import { Link } from 'react-router-dom'
import brandPanel from '../../assets/turfmate-brand-panel.png'
import './layout.css'

function Layout({ children }) {
  return (
    <main className="auth-page">
      <section className="auth-brand" aria-label="TurfMate">
        <img
          alt="TurfMate — Play. Split. Settle. Your weekly futsal, sorted."
          className="auth-brand-image"
          src={brandPanel}
        />
        <Link aria-label="Go to TurfMate home page" className="auth-brand-home" to="/" />
      </section>

      <section className="auth-content">{children}</section>
    </main>
  )
}

export default Layout
