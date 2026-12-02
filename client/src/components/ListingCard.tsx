import { useState } from 'react'
import type { Listing } from '../types'

const vnd = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

type Props = {
  listing: Listing
  onEdit: () => void
  onDelete: () => void
}

export function ListingCard({ listing, onEdit, onDelete }: Props) {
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

      <h3>{listing.title}</h3>
      <p className="price">{vnd.format(listing.price)}</p>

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
