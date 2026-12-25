import { uploadUrl } from '../../utils/urls'
import Icon from '../ui/Icon'
import CourtPlaceholder from './CourtPlaceholder'
import './venues.css'

// Splits "Parking, Floodlights" into ["Parking", "Floodlights"].
function splitAmenities(text) {
  return (text ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

// One venue shown as a card. Edit and delete buttons appear only when the
// page passes `canManage` (admins).
function VenueCard({ venue, canManage, onEdit, onDelete }) {
  const amenities = splitAmenities(venue.amenities)
  const photo = uploadUrl(venue.image_path)

  return (
    <article className="venue-card">
      {/* Photo, or a drawn court when there is no photo. */}
      <div className="venue-card-media">
        {photo ? <img alt={`${venue.name} court`} src={photo} /> : <CourtPlaceholder />}
      </div>

      <div className="venue-card-body">
        <h2>{venue.name}</h2>

        <ul className="venue-card-meta">
          <li>
            <Icon name="pin" />
            {venue.address}
          </li>
          <li>
            <Icon name="card" />
            <span className="venue-price">Rs. {venue.price_per_hour} per hour</span>
          </li>
          {venue.contact && (
            <li>
              <Icon name="profile" />
              {venue.contact}
            </li>
          )}
        </ul>

        {amenities.length > 0 && (
          <ul className="amenity-list">
            {amenities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        {canManage && (
          <footer className="venue-card-footer">
            <button aria-label={`Edit ${venue.name}`} onClick={() => onEdit(venue)} type="button">
              <Icon name="edit" />
            </button>
            <button aria-label={`Delete ${venue.name}`} className="is-danger" onClick={() => onDelete(venue)} type="button">
              <Icon name="trash" />
            </button>
          </footer>
        )}
      </div>
    </article>
  )
}

export default VenueCard
