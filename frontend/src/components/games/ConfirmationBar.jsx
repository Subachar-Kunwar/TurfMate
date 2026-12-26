import { useState } from 'react'
import { confirmGame, withdrawConfirmation } from '../../api/games'

// Progress bar and answer buttons for one game.
// Players and substitutes can answer IN or OUT (or clear their answer);
// every role sees how many places are taken.
function ConfirmationBar({ game, role, onGameChange }) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  const canAnswer = role === 'player' || role === 'substitute'
  const isOpen = game.status === 'open'
  const isFull = game.confirmed_count >= game.max_players
  const percent = Math.min(100, Math.round((game.confirmed_count / game.max_players) * 100))

  // Sends IN or OUT to the server and passes the updated game to the page.
  async function answer(status) {
    setError('')
    setIsBusy(true)
    try {
      const { game: updated } = await confirmGame(game.id, status)
      onGameChange(updated)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save your answer.')
    } finally {
      setIsBusy(false)
    }
  }

  // Removes the player's answer.
  async function withdraw() {
    setError('')
    setIsBusy(true)
    try {
      const { game: updated } = await withdrawConfirmation(game.id)
      onGameChange(updated)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not clear your answer.')
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="confirm-bar">
      {/* How full the game is. */}
      <div
        aria-label="Confirmed players"
        aria-valuemax={game.max_players}
        aria-valuemin={0}
        aria-valuenow={game.confirmed_count}
        className="confirm-progress"
        role="progressbar"
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="confirm-count">
        {game.confirmed_count} of {game.max_players} confirmed{isFull ? ' (full)' : ''}
      </p>

      {/* Answer buttons for players and substitutes. */}
      {canAnswer && isOpen && (
        <div className="confirm-actions">
          <button
            className={`confirm-btn is-in${game.my_status === 'in' ? ' is-active' : ''}`}
            disabled={isBusy || (isFull && game.my_status !== 'in')}
            onClick={() => answer('in')}
            type="button"
          >
            {"I'm in"}
          </button>
          <button
            className={`confirm-btn is-out${game.my_status === 'out' ? ' is-active' : ''}`}
            disabled={isBusy}
            onClick={() => answer('out')}
            type="button"
          >
            {"I'm out"}
          </button>
          {game.my_status && (
            <button className="confirm-clear" disabled={isBusy} onClick={withdraw} type="button">
              Clear answer
            </button>
          )}
        </div>
      )}
      {canAnswer && !isOpen && <p className="confirm-note">Answers are closed for this game.</p>}
      {error && <p className="profile-message is-error" role="alert">{error}</p>}
    </div>
  )
}

export default ConfirmationBar