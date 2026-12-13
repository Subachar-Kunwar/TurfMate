import '../components/landing/landing.css'
import CallToAction from '../components/landing/CallToAction'
import Features from '../components/landing/Features'
import Hero from '../components/landing/Hero'
import HowItWorks from '../components/landing/HowItWorks'
import Settlement from '../components/landing/Settlement'
import Footer from '../components/layout/Footer'
import Navbar from '../components/layout/Navbar'

function Landing() {
  return (
    <div className="site lp">
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Settlement />
        <Features />
        <CallToAction />
      </main>
      <Footer />
    </div>
  )
}

export default Landing
