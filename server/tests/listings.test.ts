import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { app } from '../src/app'

describe('Campus Cart API', () => {
  it('reports health', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })

  it('reports readiness including the database', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok', db: 'ok' })
    expect(res.headers['x-request-id']).toBeTruthy()
  })

  it('rejects a listing with an empty title', async () => {
    const res = await request(app)
      .post('/api/listings')
      .send({ title: '   ', price: 50_000, category: 'books' })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Title is required')
  })

  it('rejects a negative price', async () => {
    const res = await request(app)
      .post('/api/listings')
      .send({ title: 'Desk lamp', price: -1, category: 'other' })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Price cannot be negative')
  })

  it('creates, updates, reads and deletes a listing', async () => {
    const created = await request(app).post('/api/listings').send({
      title: 'Test listing',
      description: 'Created by the API test',
      price: 50_000,
      category: 'books',
    })

    expect(created.status).toBe(201)
    expect(Number.isInteger(created.body.id)).toBe(true)
    expect(created.body.id).toBeGreaterThan(0)
    expect(created.body).toMatchObject({
      title: 'Test listing',
      description: 'Created by the API test',
      price: 50_000,
      category: 'books',
      status: 'available',
    })

    const id = created.body.id as number

    const updated = await request(app)
      .put(`/api/listings/${id}`)
      .send({ status: 'sold', price: 45_000 })

    expect(updated.status).toBe(200)
    expect(updated.body.status).toBe('sold')
    expect(updated.body.price).toBe(45_000)

    const read = await request(app).get(`/api/listings/${id}`)
    expect(read.status).toBe(200)
    expect(read.body.title).toBe('Test listing')

    const deleted = await request(app).delete(`/api/listings/${id}`)
    expect(deleted.status).toBe(204)

    const missing = await request(app).get(`/api/listings/${id}`)
    expect(missing.status).toBe(404)
  })
})
