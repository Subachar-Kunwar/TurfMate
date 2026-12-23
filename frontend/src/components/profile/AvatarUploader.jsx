import { useEffect, useRef, useState } from 'react'
import { removeAvatar, uploadAvatar } from '../../api/profile'
import useAuth from '../../hooks/useAuth'
import { validateImageFile } from '../../utils/validators'
import Avatar from '../ui/Avatar'
import './profile.css'

// Lets the logged-in user choose, preview, upload and (admins only) remove
// their profile photo. After a successful upload the shared user is updated,
// so every page shows the new photo straight away.
function AvatarUploader() {
  const { user, updateUser } = useAuth()
  const fileInputRef = useRef(null)

  // The file the user picked but has not uploaded yet, and its local preview.
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [message, setMessage] = useState({ type: '', text: '' })
  const [isBusy, setIsBusy] = useState(false)

  // Release the temporary preview address when it changes or the page closes.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Admins may remove their photo; everyone else must keep one.
  const canRemove = user?.role === 'admin' && Boolean(user?.avatar_path)

  // Called when the user picks a file: validate it and show a preview.
  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    const problem = validateImageFile(file)
    if (problem) {
      setSelectedFile(null)
      setPreviewUrl('')
      setMessage({ type: 'error', text: problem })
      return
    }

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setMessage({ type: '', text: '' })
  }

  // Forgets the chosen file and clears the file input.
  function clearSelection() {
    setSelectedFile(null)
    setPreviewUrl('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Sends the chosen file to the server and updates the logged-in user.
  async function handleUpload() {
    setIsBusy(true)
    setMessage({ type: '', text: '' })

    try {
      const result = await uploadAvatar(selectedFile)
      updateUser({ avatar_path: result.user.avatar_path })
      clearSelection()
      setMessage({ type: 'success', text: 'Profile photo updated.' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Upload failed. Please try again.',
      })
    } finally {
      setIsBusy(false)
    }
  }

  // Removes the saved photo (admin only).
  async function handleRemove() {
    setIsBusy(true)
    setMessage({ type: '', text: '' })

    try {
      await removeAvatar()
      updateUser({ avatar_path: null })
      setMessage({ type: 'success', text: 'Profile photo removed.' })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Could not remove the photo.',
      })
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="avatar-uploader">
      <Avatar previewSrc={previewUrl} size="xl" user={user} />

      <div className="avatar-uploader-controls">
        {/* Hidden input; the visible button below opens it. */}
        <input
          accept="image/jpeg,image/png,image/webp"
          className="visually-hidden"
          id="avatar-file"
          onChange={handleFileChange}
          ref={fileInputRef}
          type="file"
        />

        {!selectedFile && (
          <label className="button-secondary" htmlFor="avatar-file">
            {user?.avatar_path ? 'Choose a new photo' : 'Choose a photo'}
          </label>
        )}

        {selectedFile && (
          <div className="avatar-uploader-actions">
            <button className="button-primary" disabled={isBusy} onClick={handleUpload} type="button">
              {isBusy ? 'Uploading...' : 'Save photo'}
            </button>
            <button className="button-secondary" disabled={isBusy} onClick={clearSelection} type="button">
              Cancel
            </button>
          </div>
        )}

        {canRemove && !selectedFile && (
          <button className="button-secondary" disabled={isBusy} onClick={handleRemove} type="button">
            Remove photo
          </button>
        )}

        <p className="avatar-uploader-hint">JPG, PNG or WebP, up to 2 MB.</p>

        {message.text && (
          <p
            className={`profile-message is-${message.type}`}
            role={message.type === 'error' ? 'alert' : 'status'}
          >
            {message.text}
          </p>
        )}
      </div>
    </div>
  )
}

export default AvatarUploader
