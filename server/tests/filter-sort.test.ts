import request from 'supertest'
import { afterEach, describe, expect, it } from 'vitest'
import { app } from '../src/app'

const marker = `zz-filter-${Date.now()}`
const createdIds: number[] = []

async function createListing(overrides: Record<string, unknown> = {}) {
  const res = await request(app)
    .post('/api/listings')
    .send({
      title: `${marker} item`,
      price: 1_000,
      category: 'other',
      ...overrides,
    })

  expect(res.status).toBe(201)
  createdIds.push(res.body.id as number)
  return res.body as { id: number; price: number }
}

afterEach(async () => {
  for (const id of createdIds.splice(0)) {
    await request(app).delete(`/api/listings/${id}`)
  }
})

describe('listing filters and sort', () => {
  it('filters by status', async () => {
    const available = await createListing({
      title: `${marker} available`,
      status: 'available',
    })
    const sold = await createListing({
      title: `${marker} sold`,
      status: 'sold',
    })

    const res = await request(app)
      .get('/api/listings')
      .query({ q: marker, status: 'available' })

    expect(res.status).toBe(200)
    const ids = res.body.map((listing: { id: number }) => listing.id)
    expect(ids).toContain(available.id)
    expect(ids).not.toContain(sold.id)
  })

  it('sorts by price ascending', async () => {
    await createListing({ title: `${marker} b`, price: 300 })
    await createListing({ title: `${marker} a`, price: 100 })
    await createListing({ title: `${marker} c`, price: 200 })

    const res = await request(app)
      .get('/api/listings')
      .query({ q: marker, sort: 'price-asc' })

    expect(res.status).toBe(200)
    const prices = res.body.map((listing: { price: number }) => listing.price)
    expect(prices).toEqual([100, 200, 300])
  })

  it('sorts by price descending', async () => {
    await createListing({ title: `${marker} b`, price: 300 })
    await createListing({ title: `${marker} a`, price: 100 })
    await createListing({ title: `${marker} c`, price: 200 })

    const res = await request(app)
      .get('/api/listings')
      .query({ q: marker, sort: 'price-desc' })

    expect(res.status).toBe(200)
    const prices = res.body.map((listing: { price: number }) => listing.price)
    expect(prices).toEqual([300, 200, 100])
  })

  it('rejects an unknown sort value', async () => {
    const res = await request(app)
      .get('/api/listings')
      .query({ sort: 'cheapest' })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe(
      'Sort must be one of: newest, price-asc, price-desc',
    )
  })

  it('rejects an unknown status value', async () => {
    const res = await request(app)
      .get('/api/listings')
      .query({ status: 'gone' })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe(
      'Status must be one of: available, reserved, sold',
    )
  })
})
