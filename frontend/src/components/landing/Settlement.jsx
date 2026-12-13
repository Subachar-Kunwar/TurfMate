import Container from '../layout/Container'

const transfers = [
  { from: 'Suresh', to: 'Ramesh', amount: 200 },
  { from: 'Bikash', to: 'Ramesh', amount: 150 },
  { from: 'Hari', to: 'Suresh', amount: 100 },
  { from: 'Dipesh', to: 'Bikash', amount: 50 },
]

function Settlement() {
  return (
    <section className="lp-section lp-settle">
      <Container className="lp-settle-grid">
        <div>
          <h2 className="lp-title">No more &ldquo;who paid what?&rdquo;</h2>
          <p className="lp-muted">
            Court fee, water, snacks: paid by different people at different times.
            TurfMate cuts the back-and-forth down to the fewest payments needed.
          </p>
          <p className="lp-big">
            12 <em>&rarr;</em> <span>4</span>
          </p>
          <p className="lp-muted">payments to settle one game</p>
        </div>
        <ul className="lp-transfers">
          {transfers.map((t) => (
            <li key={t.from}>
              <span>{t.from}</span>
              <i aria-hidden="true">&rarr;</i>
              <span>{t.to}</span>
              <strong>Rs. {t.amount}</strong>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export default Settlement
