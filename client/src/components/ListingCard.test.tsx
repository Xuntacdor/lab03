import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Listing } from '../types'
import { ListingCard } from './ListingCard'

const listing: Listing = {
  id: 1,
  title: 'Desk lamp',
  description: 'Works, small scratch on the base.',
  price: 50_000,
  category: 'furniture',
  status: 'available',
  imageUrl: null,
  sellerName: null,
  contact: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
}

function renderCard(overrides: Partial<Listing> = {}, saved = false) {
  const onEdit = vi.fn()
  const onDelete = vi.fn()
  const onToggleSave = vi.fn()
  const result = render(
    <ListingCard
      listing={{ ...listing, ...overrides }}
      saved={saved}
      onToggleSave={onToggleSave}
      onEdit={onEdit}
      onDelete={onDelete}
    />,
  )
  return { ...result, onEdit, onDelete, onToggleSave }
}

describe('ListingCard', () => {
  it('shows the title, price, category and status', () => {
    renderCard()

    expect(
      screen.getByRole('heading', { name: 'Desk lamp' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/50\.000/)).toBeInTheDocument()
    expect(screen.getByText('furniture')).toBeInTheDocument()
    expect(screen.getByText('available')).toBeInTheDocument()
  })

  it('calls onEdit and onDelete from the card buttons', async () => {
    const { onEdit, onDelete } = renderCard()

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onEdit).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('shows Save as pressed when the listing is saved', () => {
    renderCard({}, true)

    expect(screen.getByRole('button', { name: 'Saved' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('calls onToggleSave when Save is pressed', async () => {
    const { onToggleSave } = renderCard()

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(button)

    expect(onToggleSave).toHaveBeenCalledTimes(1)
  })

  it('renders a photo when imageUrl is set', () => {
    const { container } = renderCard({
      imageUrl: 'https://example.com/lamp.jpg',
    })

    const image = container.querySelector('img')
    expect(image).not.toBeNull()
    expect(image).toHaveAttribute('src', 'https://example.com/lamp.jpg')
    expect(image).toHaveAttribute('loading', 'lazy')
  })

  it('hides the image after it fails to load', () => {
    const { container } = renderCard({
      imageUrl: 'https://example.com/missing.jpg',
    })

    const image = container.querySelector('img')
    expect(image).not.toBeNull()
    fireEvent.error(image as HTMLImageElement)

    expect(container.querySelector('img')).toBeNull()
    expect(
      screen.getByRole('heading', { name: 'Desk lamp' }),
    ).toBeInTheDocument()
  })
})
