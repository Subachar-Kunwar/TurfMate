import Container from '../layout/Container'
import FeatureCard from './FeatureCard'

const features = [
  { title: 'Substitute queue', description: 'Notifies the next player in line when someone drops out.' },
  { title: 'Payment tracking', description: 'See who has paid, who has not, and send reminders.' },
  { title: 'Reliability score', description: 'A trust score from attendance, punctuality and payments.' },
  { title: 'Fair rotation', description: 'Playing minutes are tracked so everyone gets a fair game.' },
  { title: 'Game history', description: 'Past games, attendance and player stats in one place.' },
  { title: 'Venue memory', description: 'Save your usual courts and reuse them in a tap.' },
]

function Features() {
  return (
    <section className="lp-section" id="features">
      <Container>
        <h2 className="lp-title">Built for the squad</h2>
        <div className="lp-feature-grid">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </Container>
    </section>
  )
}

export default Features
