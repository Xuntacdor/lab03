import type { Listing, ListingInput, Status } from './types'

// Empty in development: Vite proxies /api to http://localhost:3000.
// Set VITE_API_URL to the API origin when deploying.
const API_BASE = import.meta.env.VITE_API_URL ?? ''

export const SORTS = ['newest', 'price-asc', 'price-desc'] as const
export type Sort = (typeof SORTS)[number]

export type ListingQuery = {
  status?: Status | 'all'
  sort?: Sort
}

type ApiErrorBody = { error?: string }

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorBody | null
    throw new Error(body?.error ?? `Request failed (${response.status})`)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export function listListings(query: ListingQuery = {}): Promise<Listing[]> {
  const params = new URLSearchParams()
  if (query.status && query.status !== 'all') {
    params.set('status', query.status)
  }
  if (query.sort) {
    params.set('sort', query.sort)
  }

  const search = params.toString()
  return request<Listing[]>(`/listings${search ? `?${search}` : ''}`)
}

export function getListing(id: number): Promise<Listing> {
  return request<Listing>(`/listings/${id}`)
}

export function createListing(input: ListingInput): Promise<Listing> {
  return request<Listing>('/listings', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateListing(
  id: number,
  input: Partial<ListingInput>,
): Promise<Listing> {
  return request<Listing>(`/listings/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export function deleteListing(id: number): Promise<void> {
  return request<void>(`/listings/${id}`, { method: 'DELETE' })
}
