import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createListing,
  deleteListing,
  listListings,
  updateListing,
  type Sort,
} from '../api'
import { ListingCard } from '../components/ListingCard'
import { ListingForm } from '../components/ListingForm'
import { readFavoriteIds, writeFavoriteIds } from '../lib/favorites'
import {
  CATEGORIES,
  STATUSES,
  type Category,
  type Listing,
  type ListingInput,
  type Status,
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
  const [status, setStatus] = useState<Status | 'all'>('all')
  const [sort, setSort] = useState<Sort>('newest')
  const [editing, setEditing] = useState<Listing | null>(null)
  const [busy, setBusy] = useState(false)
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() =>
    readFavoriteIds(),
  )
  const [savedOnly, setSavedOnly] = useState(false)

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setListings(await listListings({ status, sort }))
      setError(null)
    } catch (loadError) {
      setError(messageOf(loadError))
    } finally {
      setLoading(false)
    }
  }, [status, sort])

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
      const matchesSaved = !savedOnly || favoriteSet.has(listing.id)
      return matchesText && matchesCategory && matchesSaved
    })
  }, [listings, query, category, savedOnly, favoriteSet])

  function setFavorites(next: number[]) {
    writeFavoriteIds(next)
    setFavoriteIds(next)
  }

  function toggleSave(id: number) {
    setFavorites(
      favoriteIds.includes(id)
        ? favoriteIds.filter((value) => value !== id)
        : [...favoriteIds, id],
    )
  }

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
      if (favoriteSet.has(listing.id)) {
        setFavorites(favoriteIds.filter((id) => id !== listing.id))
      }
      await load()
    } catch (deleteError) {
      setError(messageOf(deleteError))
    }
  }

  return (
    <main id="main" className="page">
      <section className="hero" aria-labelledby="hero-heading">
        <p className="eyebrow">Student marketplace</p>
        <h1 id="hero-heading">Good second-hand, student prices.</h1>
        <p className="tagline">
          Books, lamps, fans and furniture from students in your dorm. Meet on
          campus and pay in person.
        </p>
        <div className="hero-search">
          <span className="hero-search-icon" aria-hidden="true">
            🔍
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search books, lamps, fans…"
            aria-label="Search listings"
          />
        </div>
      </section>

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
        <section className="panel" id="post" aria-labelledby="form-heading">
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

        <section className="results" id="listings" aria-labelledby="list-heading">
          <div className="toolbar" id="filters">
            <h2 id="list-heading" className="visually-hidden">
              Listings
            </h2>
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
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as Status | 'all')
              }
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              aria-label="Sort listings"
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
            <button
              type="button"
              className="saved-filter"
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly((value) => !value)}
            >
              Saved only
              <span className="count" aria-hidden="true">
                {favoriteIds.length}
              </span>
            </button>
            <span className="count" aria-live="polite">
              {visible.length} {visible.length === 1 ? 'listing' : 'listings'}
            </span>
          </div>

          {loading ? (
            <p className="state">Loading listings…</p>
          ) : visible.length === 0 ? (
            <p className="state">
              {savedOnly
                ? 'No saved listings yet.'
                : listings.length === 0 && status === 'all'
                  ? 'No listings yet. Post the first item.'
                  : 'No listings match your search or filters.'}
            </p>
          ) : (
            <div className="grid">
              {visible.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  saved={favoriteSet.has(listing.id)}
                  onToggleSave={() => toggleSave(listing.id)}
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
    </main>
  )
}
