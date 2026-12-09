import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getListing } from '../api'
import type { Listing } from '../types'
import { ListingDetailPage } from './ListingDetailPage'

vi.mock('../api', () => ({ getListing: vi.fn() }))

const listing: Listing = {
  id: 7,
  title: 'Desk lamp',
  description: 'Slight scratch on the base but the bulb is new.',
  price: 45_000,
  category: 'furniture',
  status: 'available',
  imageUrl: 'https://example.com/lamp.jpg',
  sellerName: 'Minh',
  contact: 'minh@example.com',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
}

beforeEach(() => {
  vi.mocked(getListing).mockReset()
})

describe('ListingDetailPage', () => {
  it('shows the photo, full description, price, category and status', async () => {
    vi.mocked(getListing).mockResolvedValue(listing)

    const { container } = render(<ListingDetailPage id={7} />)

    expect(
      await screen.findByRole('heading', { name: 'Desk lamp' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Slight scratch/)).toBeInTheDocument()
    expect(screen.getByText(/45\.000/)).toBeInTheDocument()
    expect(screen.getByText('furniture')).toBeInTheDocument()
    expect(screen.getByText('available')).toBeInTheDocument()
    expect(container.querySelector('img')).toHaveAttribute(
      'src',
      'https://example.com/lamp.jpg',
    )
    expect(getListing).toHaveBeenCalledWith(7)
  })

  it('links an email contact with mailto:', async () => {
    vi.mocked(getListing).mockResolvedValue(listing)

    render(<ListingDetailPage id={7} />)

    const link = await screen.findByRole('link', { name: 'minh@example.com' })
    expect(link).toHaveAttribute('href', 'mailto:minh@example.com')
    expect(screen.getByText('Minh')).toBeInTheDocument()
  })

  it('links a phone contact with tel:', async () => {
    vi.mocked(getListing).mockResolvedValue({
      ...listing,
      contact: '090 123 4567',
    })

    render(<ListingDetailPage id={7} />)

    const link = await screen.findByRole('link', { name: /090 123 4567/ })
    expect(link).toHaveAttribute('href', 'tel:0901234567')
  })

  it('shows fallbacks when the photo and contact are missing', async () => {
    vi.mocked(getListing).mockResolvedValue({
      ...listing,
      imageUrl: null,
      sellerName: null,
      contact: null,
    })

    render(<ListingDetailPage id={7} />)

    expect(await screen.findByText('No photo')).toBeInTheDocument()
    expect(screen.getByText('Contact not provided')).toBeInTheDocument()
  })

  it('shows a not-found message with a way back', async () => {
    vi.mocked(getListing).mockRejectedValue(new Error('Listing not found'))

    render(<ListingDetailPage id={999} />)

    expect(
      await screen.findByRole('heading', { name: 'Listing not found' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Back to marketplace' }),
    ).toHaveAttribute('href', '/')
  })
})
