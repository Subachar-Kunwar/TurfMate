import DashboardLayout from '../components/layout/DashboardLayout'

// Static preview (Sprint 4). Visible only to organizers and admins (see AppRoutes).
const samplePlayers = [
  { name: 'Ramesh Thapa', position: 'Midfielder', trust: 85, games: 24 },
  { name: 'Suresh Karki', position: 'Defender', trust: 78, games: 19 },
  { name: 'Bikash Rai', position: 'Forward', trust: 72, games: 15 },
  { name: 'Hari Gurung', position: 'Midfielder', trust: 82, games: 21 },
]

function Players() {
  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Players</h1>
          <p>Reliability overview of the players in your group.</p>
        </div>
      </div>

      <p className="preview-banner">Preview with sample data. Live player stats are coming in a later sprint.</p>

      <section className="dashboard-panel table-panel" aria-labelledby="players-title">
        <h2 id="players-title">Squad</h2>
        <table className="simple-table">
          <thead>
            <tr><th>Player</th><th>Position</th><th>Games played</th><th>Trust score</th></tr>
          </thead>
          <tbody>
            {samplePlayers.map((player) => (
              <tr key={player.name}>
                <td>{player.name}</td>
                <td>{player.position}</td>
                <td>{player.games}</td>
                <td><strong>{player.trust}</strong>/100</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  )
}

export default Players
