import { useEffect, useState } from 'react'
import { getListing } from '../api'
import { contactHref, formatPrice } from '../lib/format'
import type { Listing } from '../types'

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong'
}

export function ListingDetailPage({ id }: { id: number }) {
  const [listing, setListing] = useState<Listing | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)

    getListing(id)
      .then((value) => {
        if (!active) return
        setListing(value)
        setError(null)
      })
      .catch((loadError: unknown) => {
        if (!active) return
        setError(messageOf(loadError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <main id="main" className="page">
        <p className="state">Loading listing…</p>
      </main>
    )
  }

  if (!listing) {
    const notFound = error === 'Listing not found'
    return (
      <main id="main" className="page detail-page">
        <a className="back-link" href="/">
          ← Back to marketplace
        </a>
        <h1>{notFound ? 'Listing not found' : 'Could not load listing'}</h1>
        {error && !notFound && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <p className="state">
          It may have been removed. <a href="/">Back to marketplace</a>
        </p>
      </main>
    )
  }

  return (
    <main id="main" className="page detail-page">
      <a className="back-link" href="/">
        ← Back to marketplace
      </a>

      <article className="detail-card">
        {listing.imageUrl ? (
          <img
            className="detail-image"
            src={listing.imageUrl}
            alt={listing.title}
          />
        ) : (
          <div className="detail-image detail-placeholder">No photo</div>
        )}

        <div className="detail-body">
          <div className="card-top">
            <span className="badge">{listing.category}</span>
            <span className={`status status-${listing.status}`}>
              {listing.status}
            </span>
          </div>

          <h1>{listing.title}</h1>
          <p className="price">{formatPrice(listing.price)}</p>
          <p className="description">
            {listing.description || 'No description provided.'}
          </p>

          <section className="seller" aria-labelledby="seller-heading">
            <h2 id="seller-heading">Seller</h2>
            <p>{listing.sellerName ?? 'Seller name not provided'}</p>
            {listing.contact ? (
              <a href={contactHref(listing.contact)}>{listing.contact}</a>
            ) : (
              <p>Contact not provided</p>
            )}
          </section>
        </div>
      </article>
    </main>
  )
}
