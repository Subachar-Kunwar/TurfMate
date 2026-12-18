import { Link } from 'react-router-dom'
import turfMateLogo from '../../assets/turfmate-logo.png'
import turfMateLogoLight from '../../assets/turfmate-logo-light.png'
import './logo.css'

// One shared logo so every page shows the same brand mark.
// variant="light" is the white/amber version used on dark green backgrounds
// (the same logo as the login and register panels).
function Logo({ to = '/', variant = 'default' }) {
  return (
    <Link aria-label="TurfMate home" className="site-logo" to={to}>
      <img alt="TurfMate" src={variant === 'light' ? turfMateLogoLight : turfMateLogo} />
    </Link>
  )
}

export default Logo
