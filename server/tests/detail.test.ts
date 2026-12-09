import request from 'supertest'
import { afterEach, describe, expect, it } from 'vitest'
import { app } from '../src/app'

const marker = `zz-detail-${Date.now()}`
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
  return res.body as { id: number }
}

afterEach(async () => {
  for (const id of createdIds.splice(0)) {
    await request(app).delete(`/api/listings/${id}`)
  }
})

describe('GET /api/listings/:id', () => {
  it('returns the full listing with seller contact', async () => {
    const created = await createListing({
      title: `${marker} desk lamp`,
      description: 'Slight scratch on the base but the bulb is new.',
      price: 45_000,
      category: 'furniture',
      imageUrl: 'https://example.com/lamp.jpg',
      sellerName: 'Minh',
      contact: 'minh@example.com',
    })

    const res = await request(app).get(`/api/listings/${created.id}`)

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      id: created.id,
      description: 'Slight scratch on the base but the bulb is new.',
      imageUrl: 'https://example.com/lamp.jpg',
      sellerName: 'Minh',
      contact: 'minh@example.com',
    })
  })

  it('returns 404 for an unknown listing', async () => {
    const res = await request(app).get('/api/listings/999999')

    expect(res.status).toBe(404)
    expect(res.body).toEqual({ error: 'Listing not found' })
  })

  it('returns 400 for a non-numeric id', async () => {
    const res = await request(app).get('/api/listings/not-a-number')

    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/positive number/i)
  })
})

describe('listing seller contact', () => {
  it('saves an email contact', async () => {
    const created = await createListing({
      title: `${marker} email`,
      sellerName: 'Linh',
      contact: 'linh@example.com',
    })

    const res = await request(app).get(`/api/listings/${created.id}`)

    expect(res.body.sellerName).toBe('Linh')
    expect(res.body.contact).toBe('linh@example.com')
  })

  it('saves a phone contact', async () => {
    const created = await createListing({
      title: `${marker} phone`,
      sellerName: 'Linh',
      contact: '090 123 4567',
    })

    const res = await request(app).get(`/api/listings/${created.id}`)

    expect(res.body.contact).toBe('090 123 4567')
  })

  it('rejects a contact that is neither an email nor a phone number', async () => {
    const res = await request(app).post('/api/listings').send({
      title: `${marker} bad contact`,
      price: 1_000,
      category: 'other',
      contact: 'message me on Discord',
    })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe(
      'Contact must be an email address or a phone number',
    )
  })

  it('stores an empty seller name and contact as null', async () => {
    const created = await createListing({
      title: `${marker} no contact`,
      sellerName: '',
      contact: '',
    })

    const res = await request(app).get(`/api/listings/${created.id}`)

    expect(res.body.sellerName).toBeNull()
    expect(res.body.contact).toBeNull()
  })
})
