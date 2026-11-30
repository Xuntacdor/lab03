import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createListing,
  deleteListing,
  listListings,
  updateListing,
} from '../api'
import { ListingCard } from '../components/ListingCard'
import { ListingForm } from '../components/ListingForm'
import {
  CATEGORIES,
  type Category,
  type Listing,
  type ListingInput,
} from '../types'

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong'
}

export function MarketplacePage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [editing, setEditing] = useState<Listing | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setListings(await listListings())
      setError(null)
    } catch (loadError) {
      setError(messageOf(loadError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase()
    return listings.filter((listing) => {
      const matchesText =
        !text ||
        listing.title.toLowerCase().includes(text) ||
        listing.description.toLowerCase().includes(text)
      const matchesCategory =
        category === 'all' || listing.category === category
      return matchesText && matchesCategory
    })
  }, [listings, query, category])

  async function handleSubmit(input: ListingInput) {
    setBusy(true)
    try {
      if (editing) {
        await updateListing(editing.id, input)
      } else {
        await createListing(input)
      }
      setEditing(null)
      await load()
    } catch (submitError) {
      setError(messageOf(submitError))
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(listing: Listing) {
    if (!window.confirm(`Delete "${listing.title}"?`)) return

    try {
      await deleteListing(listing.id)
      if (editing?.id === listing.id) setEditing(null)
      await load()
    } catch (deleteError) {
      setError(messageOf(deleteError))
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Campus Cart</p>
        <h1>Buy and sell on campus</h1>
        <p className="tagline">
          Textbooks, lamps, fans and furniture from students in your dorm.
        </p>
      </header>

      {error && (
        <div className="alert" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="link-button"
            onClick={() => setError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="layout">
        <section className="panel" aria-labelledby="form-heading">
          <h2 id="form-heading">
            {editing ? 'Edit listing' : 'Post an item'}
          </h2>
          <ListingForm
            key={editing?.id ?? 'new'}
            editing={editing}
            busy={busy}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
          />
        </section>

        <section aria-labelledby="list-heading">
          <div className="toolbar">
            <h2 id="list-heading" className="visually-hidden">
              Listings
            </h2>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title or description"
              aria-label="Search listings"
            />
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as Category | 'all')
              }
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <span className="count">
              {visible.length} {visible.length === 1 ? 'listing' : 'listings'}
            </span>
          </div>

          {loading ? (
            <p className="state">Loading listings…</p>
          ) : visible.length === 0 ? (
            <p className="state">
              {listings.length === 0
                ? 'No listings yet. Post the first item.'
                : 'No listings match your search.'}
            </p>
          ) : (
            <div className="grid">
              {visible.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onEdit={() => {
                    setEditing(listing)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  onDelete={() => void handleDelete(listing)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
