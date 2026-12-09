import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  CATEGORIES,
  STATUSES,
  type Category,
  type Listing,
  type ListingInput,
  type Status,
} from '../types'

type Props = {
  editing: Listing | null
  busy: boolean
  onSubmit: (input: ListingInput) => Promise<void>
  onCancel: () => void
}

export function ListingForm({ editing, busy, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(editing?.title ?? '')
  const [description, setDescription] = useState(editing?.description ?? '')
  const [price, setPrice] = useState(
    editing ? String(editing.price) : '',
  )
  const [category, setCategory] = useState<Category>(
    editing?.category ?? 'books',
  )
  const [status, setStatus] = useState<Status>(editing?.status ?? 'available')
  const [imageUrl, setImageUrl] = useState(editing?.imageUrl ?? '')
  const [sellerName, setSellerName] = useState(editing?.sellerName ?? '')
  const [contact, setContact] = useState(editing?.contact ?? '')
  const [localError, setLocalError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setLocalError('Title is required')
      return
    }

    const priceText = price.trim()
    const priceValue = Number(priceText)
    if (priceText === '' || !Number.isInteger(priceValue) || priceValue < 0) {
      setLocalError('Price must be a whole number of 0 or more')
      return
    }

    setLocalError(null)
    await onSubmit({
      title: cleanTitle,
      description: description.trim(),
      price: priceValue,
      category,
      status,
      imageUrl: imageUrl.trim(),
      sellerName: sellerName.trim(),
      contact: contact.trim(),
    })
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="form">
      {localError && (
        <p className="field-error" role="alert">
          {localError}
        </p>
      )}

      <label>
        Title
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={100}
          placeholder="e.g. IKEA desk lamp"
          required
        />
      </label>

      <label>
        Description <span className="hint">(optional, 1000 chars)</span>
        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={1000}
          rows={4}
          placeholder="Condition, pickup spot, anything a buyer should know"
        />
      </label>

      <label>
        Image URL <span className="hint">(optional, http:// or https://)</span>
        <input
          type="text"
          inputMode="url"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          maxLength={500}
          placeholder="https://example.com/photo.jpg"
        />
      </label>

      <label>
        Seller name <span className="hint">(optional)</span>
        <input
          value={sellerName}
          onChange={(event) => setSellerName(event.target.value)}
          maxLength={80}
          placeholder="e.g. Minh"
        />
      </label>

      <label>
        Contact <span className="hint">(optional, email or phone)</span>
        <input
          value={contact}
          onChange={(event) => setContact(event.target.value)}
          maxLength={120}
          placeholder="minh@example.com or 090 123 4567"
        />
      </label>

      <div className="form-row">
        <label>
          Price (VND)
          <input
            type="number"
            min={0}
            step={1000}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="50000"
            required
          />
        </label>

        <label>
          Category
          <select
            aria-label="Category"
            value={category}
            onChange={(event) => setCategory(event.target.value as Category)}
          >
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Status
        <select
          aria-label="Status"
          value={status}
          onChange={(event) => setStatus(event.target.value as Status)}
        >
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>

      <div className="form-actions">
        <button type="submit" disabled={busy}>
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Post listing'}
        </button>
        {editing && (
          <button
            type="button"
            className="secondary"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
