import { useEffect, useRef, useState } from 'react'
import { uploadUrl } from '../../utils/urls'
import { maxVenueImageBytes, validateImageFile, validateVenueForm } from '../../utils/validators'
import Alert from '../ui/Alert'
import Input from '../ui/Input'
import CourtPlaceholder from './CourtPlaceholder'
import '../ui/controls.css'
import '../ui/modal.css'
import './venues.css'

// Form used by admins to add or edit a venue, including its photo.
// `venue` is null when adding. `onSubmit` receives
// { values, imageFile, removeImage } and saves everything.
function VenueForm({ venue, onSubmit, onCancel }) {
  const isNew = !venue
  const fileInputRef = useRef(null)

  const [values, setValues] = useState({
    name: venue?.name ?? '',
    address: venue?.address ?? '',
    contact: venue?.contact ?? '',
    price_per_hour: String(venue?.price_per_hour ?? 1000),
    amenities: venue?.amenities ?? '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Photo state: a newly chosen file (with preview) or a request to remove the saved one.
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [removeImage, setRemoveImage] = useState(false)
  const [imageError, setImageError] = useState('')

  // Release the temporary preview address when it changes or the form closes.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Updates one text field and clears its error while the user types.
  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  // Validates the chosen photo and shows a preview.
  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const problem = validateImageFile(file, maxVenueImageBytes)
    if (problem) {
      setImageFile(null)
      setPreviewUrl('')
      setImageError(problem)
      return
    }

    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setRemoveImage(false)
    setImageError('')
  }

  // Forgets the newly chosen file.
  function clearChosenFile() {
    setImageFile(null)
    setPreviewUrl('')
    setImageError('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Validates the text fields, then hands everything to the page to save.
  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')

    const validationErrors = validateVenueForm(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit({
        values: {
          name: values.name.trim(),
          address: values.address.trim(),
          contact: values.contact.trim(),
          price_per_hour: Number(values.price_per_hour),
          amenities: values.amenities.trim(),
        },
        imageFile,
        removeImage,
      })
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Could not save the venue.')
      setIsSubmitting(false)
    }
  }

  // What the preview box shows: a new file, the saved photo, or the court drawing.
  const savedPhoto = !removeImage && venue?.image_path ? uploadUrl(venue.image_path) : ''
  const shownPhoto = previewUrl || savedPhoto

  return (
    <form className="modal-form" noValidate onSubmit={handleSubmit}>
      <h2>{isNew ? 'Add venue' : 'Edit venue'}</h2>

      {/* Photo chooser. */}
      <div className="venue-photo-field">
        <div className="venue-photo-preview">
          {shownPhoto ? <img alt="Venue preview" src={shownPhoto} /> : <CourtPlaceholder />}
        </div>
        <input
          accept="image/jpeg,image/png,image/webp"
          className="visually-hidden"
          id="venue-photo"
          onChange={handleFileChange}
          ref={fileInputRef}
          type="file"
        />
        <div className="venue-photo-actions">
          <label className="button-secondary" htmlFor="venue-photo">
            {shownPhoto ? 'Change photo' : 'Choose photo'}
          </label>
          {imageFile && (
            <button className="button-secondary" onClick={clearChosenFile} type="button">
              Discard new photo
            </button>
          )}
          {!imageFile && savedPhoto && (
            <button className="button-secondary" onClick={() => setRemoveImage(true)} type="button">
              Remove photo
            </button>
          )}
          {removeImage && (
            <button className="button-secondary" onClick={() => setRemoveImage(false)} type="button">
              Keep saved photo
            </button>
          )}
        </div>
        <span className="field-hint">JPG, PNG or WebP, up to 5 MB.</span>
        {imageError && <span className="field-error" role="alert">{imageError}</span>}
      </div>

      <Input error={errors.name} label="Venue name" maxLength={120} name="name" onChange={handleChange} type="text" value={values.name} />
      <Input error={errors.address} label="Address" maxLength={200} name="address" onChange={handleChange} type="text" value={values.address} />

      <div className="form-row">
        <Input error={errors.contact} label="Contact (optional)" maxLength={20} name="contact" onChange={handleChange} type="tel" value={values.contact} />
        <Input error={errors.price_per_hour} label="Price per hour (Rs.)" min={0} name="price_per_hour" onChange={handleChange} type="number" value={values.price_per_hour} />
      </div>

      <label className={`field${errors.amenities ? ' has-error' : ''}`}>
        <span className="field-label">Amenities (optional, comma separated)</span>
        <textarea className="plain-textarea" maxLength={300} name="amenities" onChange={handleChange} placeholder="Floodlights, parking, showers" rows={2} value={values.amenities} />
        {errors.amenities && <span className="field-error" role="alert">{errors.amenities}</span>}
      </label>

      {serverError && <Alert>{serverError}</Alert>}

      <div className="form-actions">
        <button className="button-secondary" disabled={isSubmitting} onClick={onCancel} type="button">
          Cancel
        </button>
        <button className="button-primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? 'Saving...' : isNew ? 'Add venue' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default VenueForm
