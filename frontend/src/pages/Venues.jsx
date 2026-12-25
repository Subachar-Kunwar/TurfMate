import { useEffect, useState } from 'react'
import {
  createVenue,
  deleteVenue,
  getVenues,
  removeVenueImage,
  updateVenue,
  uploadVenueImage,
} from '../api/venues'
import DashboardLayout from '../components/layout/DashboardLayout'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Icon from '../components/ui/Icon'
import Modal from '../components/ui/Modal'
import VenueCard from '../components/venues/VenueCard'
import VenueForm from '../components/venues/VenueForm'
import useAuth from '../hooks/useAuth'
import useDebounce from '../hooks/useDebounce'
import '../components/ui/controls.css'
import '../components/venues/venues.css'

// Venues page. Everyone can browse venues; only admins can add, edit,
// delete and change photos.
function Venues() {
  const { user } = useAuth()
  const canManage = user?.role === 'admin'

  // Search box and the data that matches it.
  const [search, setSearch] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: '', venues: [], error: '' })

  // Which dialog is open, and a message shown above the list.
  const [formState, setFormState] = useState(null)
  const [venueToDelete, setVenueToDelete] = useState(null)
  const [notice, setNotice] = useState('')

  // Wait until the visitor stops typing before asking the server.
  const debouncedSearch = useDebounce(search.trim(), 400)
  const requestKey = `${debouncedSearch}|${reloadKey}`
  const isLoading = result.key !== requestKey

  // Load the venues that match the search.
  useEffect(() => {
    let active = true

    getVenues({ search: debouncedSearch })
      .then(({ venues }) => active && setResult({ key: requestKey, venues, error: '' }))
      .catch((error) => active && setResult({ key: requestKey, venues: [], error: error.message }))

    return () => {
      active = false
    }
  }, [debouncedSearch, requestKey])

  // Forces the list to load again after a change.
  const reload = () => setReloadKey((key) => key + 1)

  // Saves the form: the venue details first, then the photo (if changed).
  // If only the photo step fails, the venue is still saved and a notice
  // explains how to retry.
  async function handleSave({ values, imageFile, removeImage }) {
    const editing = formState?.venue
    const { venue } = editing ? await updateVenue(editing.id, values) : await createVenue(values)

    setNotice('')
    try {
      if (imageFile) {
        await uploadVenueImage(venue.id, imageFile)
      } else if (removeImage && editing?.image_path) {
        await removeVenueImage(venue.id)
      }
    } catch (error) {
      setNotice(
        `The venue was saved, but the photo could not be updated: ${error.message} Edit the venue to try again.`,
      )
    }

    setFormState(null)
    reload()
  }

  // Deletes the chosen venue, then refreshes the list.
  async function handleDelete() {
    await deleteVenue(venueToDelete.id)
    setVenueToDelete(null)
    reload()
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1>Venues</h1>
          <p>{canManage ? 'Add and manage the courts players can book.' : 'Browse the futsal courts available for games.'}</p>
        </div>
        {canManage && (
          <button className="button-primary" onClick={() => setFormState({ venue: null })} type="button">
            <Icon name="plus" />
            Add venue
          </button>
        )}
      </div>

      {/* Search box. */}
      <div className="list-toolbar">
        <label className="list-search">
          <Icon name="search" />
          <input
            aria-label="Search venues"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or address"
            type="search"
            value={search}
          />
        </label>
      </div>

      {notice && <p className="dashboard-alert" role="alert">{notice}</p>}
      {isLoading && <p className="dashboard-empty-state" role="status">Loading venues...</p>}
      {!isLoading && result.error && <p className="dashboard-alert" role="alert">{result.error}</p>}
      {!isLoading && !result.error && result.venues.length === 0 && (
        <p className="dashboard-empty-state">
          {debouncedSearch ? 'No venues match your search.' : 'No venues yet.'}
        </p>
      )}

      {/* The venue cards. */}
      {!isLoading && result.venues.length > 0 && (
        <div className="venues-grid">
          {result.venues.map((venue) => (
            <VenueCard
              canManage={canManage}
              key={venue.id}
              onDelete={setVenueToDelete}
              onEdit={(selected) => setFormState({ venue: selected })}
              venue={venue}
            />
          ))}
        </div>
      )}

      {/* Add / edit dialog (admins only). */}
      {canManage && formState && (
        <Modal label="Venue form" onClose={() => setFormState(null)}>
          <VenueForm onCancel={() => setFormState(null)} onSubmit={handleSave} venue={formState.venue} />
        </Modal>
      )}

      {/* Delete confirmation (admins only). */}
      {canManage && venueToDelete && (
        <ConfirmDialog
          message={`Delete ${venueToDelete.name}? Its photo will be removed too. This cannot be undone.`}
          onCancel={() => setVenueToDelete(null)}
          onConfirm={handleDelete}
          title="Delete venue?"
        />
      )}
    </DashboardLayout>
  )
}

export default Venues
