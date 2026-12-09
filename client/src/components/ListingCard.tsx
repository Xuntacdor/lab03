import { useState } from 'react'
import { formatPrice } from '../lib/format'
import type { Category, Listing } from '../types'

const CATEGORY_EMOJI: Record<Category, string> = {
  books: '📚',
  electronics: '🎧',
  furniture: '🪑',
  clothing: '🧥',
  other: '📦',
}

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
      <div className={`card-media media-${listing.category}`}>
        {showImage && listing.imageUrl ? (
          <img
            className="card-image"
            src={listing.imageUrl}
            alt={listing.title}
            loading="lazy"
            onError={() => setFailedUrl(listing.imageUrl)}
          />
        ) : (
          <span className="card-emoji" aria-hidden="true">
            {CATEGORY_EMOJI[listing.category]}
          </span>
        )}

        <button
          type="button"
          className="save-button"
          aria-pressed={saved}
          onClick={onToggleSave}
        >
          <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
          {saved ? 'Saved' : 'Save'}
        </button>

        <span className="badge card-badge">{listing.category}</span>
      </div>

      <div className="card-body">
        <h3>
          <a className="card-title-link" href={`/listings/${listing.id}`}>
            {listing.title}
          </a>
        </h3>
        <p className="price">{formatPrice(listing.price)}</p>

        {listing.description && (
          <p className="description">{listing.description}</p>
        )}

        <div className="card-seller">
          {listing.sellerName && (
            <span className="avatar" aria-hidden="true">
              {listing.sellerName.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="seller-name">
            {listing.sellerName ?? 'Campus seller'}
          </span>
          <span className={`status status-${listing.status}`}>
            {listing.status}
          </span>
        </div>

        <div className="card-actions">
          <button type="button" className="secondary" onClick={onEdit}>
            Edit
          </button>
          <button type="button" className="danger" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </article>
  )
}
