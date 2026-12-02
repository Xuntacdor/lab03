import request from 'supertest'
import { afterEach, describe, expect, it } from 'vitest'
import { app } from '../src/app'

const createdIds: number[] = []

async function createListing(body: Record<string, unknown>) {
  const res = await request(app).post('/api/listings').send(body)
  if (res.status === 201) createdIds.push(res.body.id as number)
  return res
}

afterEach(async () => {
  for (const id of createdIds.splice(0)) {
    await request(app).delete(`/api/listings/${id}`)
  }
})

describe('listing image URL', () => {
  it('rejects a non-http(s) URL', async () => {
    const res = await createListing({
      title: 'Bad image',
      price: 1_000,
      category: 'other',
      imageUrl: 'javascript:alert(1)',
    })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Image URL must start with http:// or https://')
  })

  it('rejects a malformed http URL', async () => {
    const res = await createListing({
      title: 'Broken image',
      price: 1_000,
      category: 'other',
      imageUrl: 'http://',
    })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Image URL must be a valid URL')
  })

  it('stores a valid image URL and can clear it', async () => {
    const created = await createListing({
      title: 'Lamp with photo',
      price: 50_000,
      category: 'furniture',
      imageUrl: 'https://example.com/lamp.jpg',
    })

    expect(created.status).toBe(201)
    expect(created.body.imageUrl).toBe('https://example.com/lamp.jpg')

    const cleared = await request(app)
      .put(`/api/listings/${created.body.id}`)
      .send({ imageUrl: '' })

    expect(cleared.status).toBe(200)
    expect(cleared.body.imageUrl).toBeNull()
  })

  it('defaults to no image when the field is omitted', async () => {
    const created = await createListing({
      title: 'Lamp without photo',
      price: 20_000,
      category: 'furniture',
    })

    expect(created.status).toBe(201)
    expect(created.body.imageUrl).toBeNull()
  })
})
