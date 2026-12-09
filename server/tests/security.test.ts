import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { app } from '../src/app'

describe('security hardening', () => {
  it('sets common security headers and hides the framework', async () => {
    const res = await request(app).get('/api/health')

    expect(res.status).toBe(200)
    expect(res.headers['x-content-type-options']).toBe('nosniff')
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN')
    expect(res.headers['x-powered-by']).toBeUndefined()
  })

  it('allows the configured frontend origin', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173')

    expect(res.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173',
    )
  })

  it('does not grant CORS access to an unknown origin', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil.example')

    expect(res.headers['access-control-allow-origin']).toBeUndefined()
  })

  it('rejects an overlong search query', async () => {
    const res = await request(app)
      .get('/api/listings')
      .query({ q: 'a'.repeat(101) })

    expect(res.status).toBe(400)
    expect(res.body.error).toBe('Search query must be 100 characters or fewer')
  })

  it('rejects an oversized JSON body with 413, not 500', async () => {
    const res = await request(app)
      .post('/api/listings')
      .set('Content-Type', 'application/json')
      .send(
        JSON.stringify({
          title: 'x'.repeat(200_000),
          price: 1,
          category: 'other',
        }),
      )

    expect(res.status).toBe(413)
    expect(res.body.error).toBe('Request body is too large')
  })
})
