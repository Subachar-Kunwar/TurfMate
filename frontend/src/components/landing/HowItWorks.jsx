import Container from '../layout/Container'

const steps = [
  { title: 'Create the game', text: 'Pick the date, venue and cost. Your squad gets the invite.' },
  { title: 'Tap IN or OUT', text: 'Everyone confirms in one tap. If someone drops, a substitute is notified automatically.' },
  { title: 'Split and settle', text: 'Add the expenses once. TurfMate works out who owes whom.' },
]

function HowItWorks() {
  return (
    <section className="lp-section" id="how">
      <Container>
        <h2 className="lp-title">Three taps from booked to done</h2>
        <ol className="lp-steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="lp-step-num">0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}

export default HowItWorks
