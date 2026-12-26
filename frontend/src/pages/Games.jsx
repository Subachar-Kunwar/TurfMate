import { useEffect, useState } from 'react'
import { createGame, deleteGame, getGames, updateGame } from '../api/games'
import GameCard from '../components/games/GameCard'
import GameForm from '../components/games/GameForm'
import RosterDialog from '../components/games/RosterDialog'
import DashboardLayout from '../components/layout/DashboardLayout'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Icon from '../components/ui/Icon'
import Modal from '../components/ui/Modal'
import useAuth from '../hooks/useAuth'
import useDebounce from '../hooks/useDebounce'
import { gameStatuses } from '../utils/validators'
import '../components/games/games.css'
import '../components/ui/controls.css'

// Games page: everyone browses games; players and substitutes answer IN or
// OUT; organizers (their own games) and admins create, edit and delete.
function Games() {
  const { user } = useAuth()
  const isOrganizer = user?.role === 'organizer'
  const canCreate = isOrganizer || user?.role === 'admin'

  // Filters and the data that matches them.
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [mine, setMine] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: '', games: [], error: '' })

  // Which dialog is open.
  const [formState, setFormState] = useState(null)
  const [gameToDelete, setGameToDelete] = useState(null)
  const [rosterGame, setRosterGame] = useState(null)

  // Wait until the visitor stops typing before asking the server.
  const debouncedSearch = useDebounce(search.trim(), 400)
  const requestKey = `${debouncedSearch}|${status}|${mine}|${reloadKey}`
  const isLoading = result.key !== requestKey

  // Load the games that match the filters.
  useEffect(() => {
    let active = true

    getGames({ search: debouncedSearch, status, mine })
      .then(({ games }) => active && setResult({ key: requestKey, games, error: '' }))
      .catch((error) => active && setResult({ key: requestKey, games: [], error: error.message }))

    return () => {
      active = false
    }
  }, [debouncedSearch, status, mine, requestKey])

  // Forces the list to load again after a change.
  const reload = () => setReloadKey((key) => key + 1)

  // Organizers can edit their own games, admins can edit all (the API enforces this too).
  const canModify = (game) => user?.role === 'admin' || (isOrganizer && game.organizer_id === user.id)

  // Swaps one game in the list after its confirmation numbers changed.
  function handleGameChange(updated) {
    setResult((current) => ({
      ...current,
      games: current.games.map((game) => (game.id === updated.id ? updated : game)),
    }))
  }

  // Saves the game form: create when adding, update when editing.
  async function handleSave(values) {
    if (formState?.game) {
      await updateGame(formState.game.id, values)
    } else {
      await createGame(values)
    }
    setFormState(null)
    reload()
  }

  // Deletes the chosen game, then refreshes the list.
  async function handleDelete() {
    await deleteGame(gameToDelete.id)
    setGameToDelete(null)
    reload()
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Games</h1>
          <p>
            {canCreate
              ? 'Create and manage your weekly futsal games.'
              : 'Browse upcoming games and tell your organizer if you are in.'}
          </p>
        </div>
        {canCreate && (
          <button className="button-primary" onClick={() => setFormState({})} type="button">
            <Icon name="plus" />
            New game
          </button>
        )}
      </div>

      {/* Search and filters. */}
      <div className="list-toolbar">
        <label className="list-search">
          <Icon name="search" />
          <input
            aria-label="Search games"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title or venue"
            type="search"
            value={search}
          />
        </label>

        <select
          aria-label="Filter by status"
          className="plain-select list-select"
          onChange={(event) => setStatus(event.target.value)}
          value={status}
        >
          <option value="">All statuses</option>
          {gameStatuses.map((option) => (
            <option key={option} value={option}>
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </option>
          ))}
        </select>

        {isOrganizer && (
          <label className="games-mine-check">
            <input checked={mine} onChange={(event) => setMine(event.target.checked)} type="checkbox" />
            My games only
          </label>
        )}
      </div>

      {isLoading && <p className="dashboard-empty-state" role="status">Loading games...</p>}
      {!isLoading && result.error && <p className="dashboard-alert" role="alert">{result.error}</p>}
      {!isLoading && !result.error && result.games.length === 0 && (
        <p className="dashboard-empty-state">
          {debouncedSearch || status || mine ? 'No games match your filters.' : 'No games yet.'}
        </p>
      )}

      {/* The game cards. */}
      {!isLoading && result.games.length > 0 && (
        <div className="games-grid">
          {result.games.map((game) => (
            <GameCard
              canModify={canModify(game)}
              game={game}
              key={game.id}
              onDelete={setGameToDelete}
              onEdit={(selected) => setFormState({ game: selected })}
              onGameChange={handleGameChange}
              onShowRoster={setRosterGame}
              role={user?.role}
            />
          ))}
        </div>
      )}

      {/* Create / edit dialog. */}
      {formState && (
        <Modal label="Game form" onClose={() => setFormState(null)}>
          <GameForm game={formState.game} onCancel={() => setFormState(null)} onSubmit={handleSave} />
        </Modal>
      )}

      {/* Delete confirmation. */}
      {gameToDelete && (
        <ConfirmDialog
          message={`"${gameToDelete.title}" and everyone's answers for it will be removed. This cannot be undone.`}
          onCancel={() => setGameToDelete(null)}
          onConfirm={handleDelete}
          title="Delete game?"
        />
      )}

      {/* Who is IN. */}
      {rosterGame && <RosterDialog game={rosterGame} onClose={() => setRosterGame(null)} />}
    </DashboardLayout>
  )
}

export default Games