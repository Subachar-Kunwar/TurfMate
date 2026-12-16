import DashboardLayout from '../components/layout/DashboardLayout'

// Static preview (Sprint 4). Real payment tracking connects to the API in a later sprint.
const sampleBalances = [
  { name: 'Ramesh', status: 'Paid', amount: 150 },
  { name: 'Suresh', status: 'Paid', amount: 150 },
  { name: 'Bikash', status: 'Paid', amount: 150 },
  { name: 'Hari', status: 'Pending', amount: 150 },
  { name: 'Anil', status: 'Pending', amount: 150 },
  { name: 'Dipesh', status: 'Pending', amount: 150 },
]

function Payments() {
  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Payments</h1>
          <p>Cost split and payment tracking for your games.</p>
        </div>
      </div>

      <p className="preview-banner">Preview with sample data. Live payments are coming in a later sprint.</p>

      <div className="stat-grid">
        <div className="stat-card"><span>Total</span><strong>Rs. 1,800</strong></div>
        <div className="stat-card"><span>Per player</span><strong>Rs. 150</strong></div>
        <div className="stat-card"><span>Collected</span><strong className="is-good">58%</strong></div>
        <div className="stat-card"><span>Pending</span><strong className="is-warn">42%</strong></div>
      </div>

      <section className="dashboard-panel table-panel" aria-labelledby="balances-title">
        <h2 id="balances-title">Player balances</h2>
        <table className="simple-table">
          <thead>
            <tr><th>Player</th><th>Status</th><th>Amount</th></tr>
          </thead>
          <tbody>
            {sampleBalances.map((row) => (
              <tr key={row.name}>
                <td>{row.name}</td>
                <td><span className={`status-badge ${row.status === 'Paid' ? 'status-open' : 'status-closed'}`}>{row.status}</span></td>
                <td>Rs. {row.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  )
}

export default Payments
