import { useEffect, useState } from 'react'
import { getVenues } from '../../api/venues'
import { gameStatuses, validateGame } from '../../utils/validators'
import Alert from '../ui/Alert'
import Input from '../ui/Input'
import '../ui/controls.css'
import '../ui/modal.css'

// Turns a game (or nothing, when creating) into the starting form values.
// venue_choice is the id of a venue from the list, 'other' for a typed
// venue name, or '' when nothing is chosen yet.
function toFormValues(game) {
  let venueChoice = ''
  if (game?.venue_id) {
    venueChoice = String(game.venue_id)
  } else if (game?.venue) {
    venueChoice = 'other'
  }

  return {
    title: game?.title ?? '',
    venue_choice: venueChoice,
    venue: game?.venue_id ? '' : game?.venue ?? '',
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
  const [venues, setVenues] = useState([])
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load the venues for the drop-down list.
  useEffect(() => {
    let active = true

    getVenues()
      .then(({ venues: list }) => active && setVenues(list))
      .catch(() => active && setVenues([]))

    return () => {
      active = false
    }
  }, [])

  // Updates one field and clears its error while the user types.
  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined, venue: name === 'venue_choice' ? undefined : current.venue }))
  }

  // Validates, then builds the data the API expects and saves it.
  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const validationErrors = validateGame(values, { isNew })
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    // A venue from the list sends its id; "other" sends the typed name.
    const chosenVenue = venues.find((venue) => String(venue.id) === values.venue_choice)
    const venueFields = chosenVenue
      ? { venue_id: chosenVenue.id, venue: chosenVenue.name }
      : { venue_id: null, venue: values.venue.trim() }

    setIsSubmitting(true)
    try {
      await onSubmit({
        title: values.title.trim(),
        ...venueFields,
        game_date: values.game_date,
        game_time: values.game_time,
        max_players: Number(values.max_players),
        cost_per_player: Number(values.cost_per_player),
        status: values.status,
        notes: values.notes.trim(),
      })
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not save the game.')
      setIsSubmitting(false)
    }
  }

  return (
    <form className="modal-form" noValidate onSubmit={handleSubmit}>
      <h2>{isNew ? 'Create game' : 'Edit game'}</h2>

      <Input error={errors.title} label="Title" maxLength={120} name="title" onChange={handleChange} placeholder="Saturday morning game" type="text" value={values.title} />

      {/* Venue: pick from the venues list, or type a name with "Other". */}
      <label className={`field${errors.venue ? ' has-error' : ''}`}>
        <span className="field-label">Venue</span>
        <select className="plain-select" name="venue_choice" onChange={handleChange} value={values.venue_choice}>
          <option value="">Choose a venue</option>
          {venues.map((venue) => (
            <option key={venue.id} value={venue.id}>{venue.name}</option>
          ))}
          <option value="other">Other (type the name)</option>
        </select>
        {errors.venue && values.venue_choice !== 'other' && <span className="field-error" role="alert">{errors.venue}</span>}
      </label>
      {values.venue_choice === 'other' && (
        <Input error={errors.venue} label="Venue name" maxLength={150} name="venue" onChange={handleChange} type="text" value={values.venue} />
      )}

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
        <button className="button-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Saving...' : isNew ? 'Create game' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default GameForm