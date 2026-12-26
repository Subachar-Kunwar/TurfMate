import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'

// Shown when a logged-in user opens a page their role is not allowed to use
// (for example a player opening the Manage Users page).
function Forbidden() {
  return (
    <div className="site">
      <Navbar />
      <main className="not-found">
        <p className="not-found-code">403</p>
        <h1>Red card! You cannot open this page.</h1>
        <p>Your role does not have access to this page.</p>
        <Link className="site-btn site-btn-solid" to="/dashboard">
          Back to my dashboard
        </Link>
      </main>
      <Footer />
    </div>
  )
}

export default Forbidden