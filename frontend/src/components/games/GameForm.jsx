import { useState } from 'react'
import { gameStatuses, validateGame } from '../../utils/validators'
import Alert from '../ui/Alert'
import Input from '../ui/Input'

function toFormValues(game) {
  return {
    title: game?.title ?? '',
    venue: game?.venue ?? '',
    game_date: game?.game_date ?? '',
    game_time: game?.game_time ?? '',
    max_players: String(game?.max_players ?? 12),
    cost_per_player: String(game?.cost_per_player ?? 150),
    status: game?.status ?? 'open',
    notes: game?.notes ?? '',
  }
}

// Used for both create (no `game`) and edit (`game` provided).
function GameForm({ game, onCancel, onSubmit }) {
  const isNew = !game
  const [values, setValues] = useState(() => toFormValues(game))
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const validationErrors = validateGame(values, { isNew })
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        venue: values.venue.trim(),
        notes: values.notes.trim(),
        max_players: Number(values.max_players),
        cost_per_player: Number(values.cost_per_player),
      })
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not save the game.')
      setIsSubmitting(false)
    }
  }

  return (
    <form className="game-form" noValidate onSubmit={handleSubmit}>
      <h2>{isNew ? 'Create game' : 'Edit game'}</h2>

      <Input error={errors.title} label="Title" maxLength={120} name="title" onChange={handleChange} placeholder="Saturday morning game" type="text" value={values.title} />
      <Input error={errors.venue} label="Venue" maxLength={150} name="venue" onChange={handleChange} placeholder="KickOff Futsal, Baluwatar" type="text" value={values.venue} />

      <div className="form-row">
        <Input error={errors.game_date} label="Date" min={isNew ? new Date().toLocaleDateString('en-CA') : undefined} name="game_date" onChange={handleChange} type="date" value={values.game_date} />
        <Input error={errors.game_time} label="Time" name="game_time" onChange={handleChange} type="time" value={values.game_time} />
      </div>

      <div className="form-row">
        <Input error={errors.max_players} label="Max players" max={30} min={2} name="max_players" onChange={handleChange} type="number" value={values.max_players} />
        <Input error={errors.cost_per_player} label="Cost per player (Rs.)" min={0} name="cost_per_player" onChange={handleChange} type="number" value={values.cost_per_player} />
      </div>

      <label className={`field${errors.status ? ' has-error' : ''}`}>
        <span className="field-label">Status</span>
        <select className="plain-select" name="status" onChange={handleChange} value={values.status}>
          {gameStatuses.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
        {errors.status && <span className="field-error" role="alert">{errors.status}</span>}
      </label>

      <label className={`field${errors.notes ? ' has-error' : ''}`}>
        <span className="field-label">Notes (optional)</span>
        <textarea className="plain-textarea" maxLength={500} name="notes" onChange={handleChange} rows={3} value={values.notes} />
        {errors.notes && <span className="field-error" role="alert">{errors.notes}</span>}
      </label>

      {serverError && <Alert>{serverError}</Alert>}

      <div className="form-actions">
        <button className="button-secondary" disabled={isSubmitting} onClick={onCancel} type="button">
          Cancel
        </button>
        <button className="submit-button form-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Saving...' : isNew ? 'Create game' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default GameForm
