import { useCallback, useEffect, useState } from 'react'
import { createGame, deleteGame, getGames, updateGame } from '../api/games'
import GameCard from '../components/games/GameCard'
import GameForm from '../components/games/GameForm'
import DashboardLayout from '../components/layout/DashboardLayout'
import Icon from '../components/ui/Icon'
import Modal from '../components/ui/Modal'
import useAuth from '../hooks/useAuth'
import useDebounce from '../hooks/useDebounce'
import { gameStatuses } from '../utils/validators'
import '../components/games/games.css'

function Games() {
  const { user } = useAuth()
  const isOrganizer = user?.role === 'organizer'
  const canCreate = isOrganizer || user?.role === 'admin'

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [mine, setMine] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: '', games: [], error: '' })
  const [formState, setFormState] = useState(null) // null | { game?: Game }
  const [gameToDelete, setGameToDelete] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  const debouncedSearch = useDebounce(search.trim(), 400)
  const requestKey = `${debouncedSearch}|${status}|${mine}|${reloadKey}`
  const isLoading = result.key !== requestKey

  useEffect(() => {
    let active = true

    getGames({ search: debouncedSearch, status, mine })
      .then(({ games }) => active && setResult({ key: requestKey, games, error: '' }))
      .catch((error) => active && setResult({ key: requestKey, games: [], error: error.message }))

    return () => {
      active = false
    }
  }, [debouncedSearch, status, mine, requestKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  // Organizers can edit their own games, admins can edit all (the API enforces this too).
  const canModify = (game) => user?.role === 'admin' || (isOrganizer && game.organizer_id === user.id)

  async function handleSave(values) {
    if (formState?.game) {
      await updateGame(formState.game.id, values)
    } else {
      await createGame(values)
    }
    setFormState(null)
    reload()
  }

  async function handleConfirmDelete() {
    setDeleteError('')
    setIsDeleting(true)
    try {
      await deleteGame(gameToDelete.id)
      setGameToDelete(null)
      reload()
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'Could not delete the game.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Games</h1>
          <p>
            {canCreate
              ? 'Create and manage your weekly futsal games.'
              : 'Browse upcoming futsal games.'}
          </p>
        </div>
        {canCreate && (
          <button className="button-primary" onClick={() => setFormState({})} type="button">
            <Icon name="plus" />
            New game
          </button>
        )}
      </div>

      <div className="games-toolbar">
        <label className="search-box">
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
          className="plain-select toolbar-select"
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
          <label className="toolbar-check">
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

      {!isLoading && result.games.length > 0 && (
        <div className="games-grid">
          {result.games.map((game) => (
            <GameCard
              canModify={canModify(game)}
              game={game}
              key={game.id}
              onDelete={(selected) => {
                setDeleteError('')
                setGameToDelete(selected)
              }}
              onEdit={(selected) => setFormState({ game: selected })}
            />
          ))}
        </div>
      )}

      {formState && (
        <Modal label="Game form" onClose={() => setFormState(null)}>
          <GameForm game={formState.game} onCancel={() => setFormState(null)} onSubmit={handleSave} />
        </Modal>
      )}

      {gameToDelete && (
        <Modal label="Confirm delete" onClose={() => !isDeleting && setGameToDelete(null)}>
          <div className="game-form">
            <h2>Delete game?</h2>
            <p>
              “{gameToDelete.title}” will be permanently removed. This cannot be undone.
            </p>
            {deleteError && <p className="form-notice" role="alert">{deleteError}</p>}
            <div className="form-actions">
              <button className="button-secondary" disabled={isDeleting} onClick={() => setGameToDelete(null)} type="button">
                Cancel
              </button>
              <button className="button-danger" disabled={isDeleting} onClick={handleConfirmDelete} type="button">
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  )
}

export default Games
