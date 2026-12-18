import { Link } from 'react-router-dom'
import turfMateLogo from '../../assets/turfmate-logo.png'
import './logo.css'

// One shared logo so every page shows exactly the same brand mark.
function Logo({ to = '/' }) {
  return (
    <Link aria-label="TurfMate home" className="site-logo" to={to}>
      <img alt="TurfMate" src={turfMateLogo} />
    </Link>
  )
}

export default Logo