import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'

function NotFound() {
  return (
    <div className="site">
      <Navbar />
      <main className="not-found">
        <p className="not-found-code">404</p>
        <h1>Offside! This page doesn&rsquo;t exist.</h1>
        <p>The page you are looking for was moved or never existed.</p>
        <Link className="site-btn site-btn-solid" to="/">
          Back to TurfMate
        </Link>
      </main>
      <Footer />
    </div>
  )
}

export default NotFound