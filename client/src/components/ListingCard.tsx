import { useState } from 'react'
import { formatPrice } from '../lib/format'
import type { Listing } from '../types'

type Props = {
  listing: Listing
  saved: boolean
  onToggleSave: () => void
  onEdit: () => void
  onDelete: () => void
}

export function ListingCard({
  listing,
  saved,
  onToggleSave,
  onEdit,
  onDelete,
}: Props) {
  // Remember which URL failed so a new URL can try again without a remount.
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const showImage = Boolean(listing.imageUrl) && listing.imageUrl !== failedUrl

  return (
    <article className="card">
      {showImage && listing.imageUrl && (
        <img
          className="card-image"
          src={listing.imageUrl}
          alt=""
          loading="lazy"
          onError={() => setFailedUrl(listing.imageUrl)}
        />
      )}

      <div className="card-top">
        <span className="badge">{listing.category}</span>
        <span className={`status status-${listing.status}`}>
          {listing.status}
        </span>
      </div>

      <button
        type="button"
        className="save-button"
        aria-pressed={saved}
        onClick={onToggleSave}
      >
        <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
        {saved ? 'Saved' : 'Save'}
      </button>

      <h3>
        <a className="card-title-link" href={`/listings/${listing.id}`}>
          {listing.title}
        </a>
      </h3>
      <p className="price">{formatPrice(listing.price)}</p>

      {listing.description && (
        <p className="description">{listing.description}</p>
      )}

      <div className="card-actions">
        <button type="button" className="secondary" onClick={onEdit}>
          Edit
        </button>
        <button type="button" className="danger" onClick={onDelete}>
          Delete
        </button>
      </div>
    </article>
  )
}
