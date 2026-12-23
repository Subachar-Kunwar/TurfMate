import { useState } from 'react'
import { getUserInitials } from '../../utils/formatters'
import { uploadUrl } from '../../utils/urls'
import './avatar.css'

// Shows a user's profile photo. If the user has no photo, or the image
// fails to load, the user's initials are shown instead.
// size: 'sm' | 'md' | 'lg' | 'xl'
function Avatar({ user, size = 'md', previewSrc = '' }) {
  // Remembers which image address failed, so we stop retrying it.
  const [failedSrc, setFailedSrc] = useState('')

  // A local preview (before upload) wins over the saved photo.
  const src = previewSrc || uploadUrl(user?.avatar_path)
  const showImage = Boolean(src) && failedSrc !== src

  return (
    <span className={`avatar avatar-${size}`}>
      {showImage ? (
        <img
          alt={user?.name ? `${user.name}, profile photo` : 'Profile photo'}
          onError={() => setFailedSrc(src)}
          src={src}
        />
      ) : (
        <span aria-hidden="true">{getUserInitials(user)}</span>
      )}
    </span>
  )
}

export default Avatar
