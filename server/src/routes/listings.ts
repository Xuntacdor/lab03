import { Prisma } from '@prisma/client'
import { Router } from 'express'
import type { ZodError } from 'zod'
import { asyncHandler } from '../lib/async-handler'
import { prisma } from '../lib/prisma'
import {
  CATEGORIES,
  STATUSES,
  createListingSchema,
  updateListingSchema,
} from '../schemas/listing'

const router = Router()

const SORTS = ['newest', 'price-asc', 'price-desc'] as const

function isOneOf<T extends string>(
  values: readonly T[],
  value: string,
): value is T {
  return (values as readonly string[]).includes(value)
}

function firstIssue(error: ZodError): string {
  return error.issues[0]?.message ?? 'Invalid request body'
}

function parseId(value: string | undefined): number | null {
  if (!value) return null
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

function isNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  )
}

// GET /api/listings?q=&category=&status=&sort=
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
    if (q.length > 100) {
      res.status(400).json({
        error: 'Search query must be 100 characters or fewer',
      })
      return
    }
    const category =
      typeof req.query.category === 'string' ? req.query.category : ''
    const status = typeof req.query.status === 'string' ? req.query.status : ''
    const sortParam =
      typeof req.query.sort === 'string' ? req.query.sort : 'newest'

    if (category && !isOneOf(CATEGORIES, category)) {
      res.status(400).json({
        error: `Category must be one of: ${CATEGORIES.join(', ')}`,
      })
      return
    }
    if (status && !isOneOf(STATUSES, status)) {
      res.status(400).json({
        error: `Status must be one of: ${STATUSES.join(', ')}`,
      })
      return
    }
    if (!isOneOf(SORTS, sortParam)) {
      res.status(400).json({
        error: `Sort must be one of: ${SORTS.join(', ')}`,
      })
      return
    }

    const where: Prisma.ListingWhereInput = {}
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
      ]
    }
    if (category) where.category = category
    if (status) where.status = status

    const orderBy: Prisma.ListingOrderByWithRelationInput[] =
      sortParam === 'price-asc'
        ? [{ price: 'asc' }, { createdAt: 'desc' }]
        : sortParam === 'price-desc'
          ? [{ price: 'desc' }, { createdAt: 'desc' }]
          : [{ createdAt: 'desc' }]

    const listings = await prisma.listing.findMany({ where, orderBy })
    res.json(listings)
  }),
)

// GET /api/listings/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    if (id === null) {
      res.status(400).json({ error: 'Listing id must be a positive number' })
      return
    }

    const listing = await prisma.listing.findUnique({ where: { id } })
    if (!listing) {
      res.status(404).json({ error: 'Listing not found' })
      return
    }

    res.json(listing)
  }),
)

// POST /api/listings
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = createListingSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: firstIssue(parsed.error) })
      return
    }

    const listing = await prisma.listing.create({
      data: {
        ...parsed.data,
        imageUrl: parsed.data.imageUrl || null,
        sellerName: parsed.data.sellerName || null,
        contact: parsed.data.contact || null,
      },
    })
    res.status(201).json(listing)
  }),
)

// PUT /api/listings/:id
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    if (id === null) {
      res.status(400).json({ error: 'Listing id must be a positive number' })
      return
    }

    const parsed = updateListingSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: firstIssue(parsed.error) })
      return
    }

    try {
      const data: Prisma.ListingUpdateInput = { ...parsed.data }
      if (data.imageUrl === '') data.imageUrl = null
      if (data.sellerName === '') data.sellerName = null
      if (data.contact === '') data.contact = null

      const listing = await prisma.listing.update({
        where: { id },
        data,
      })
      res.json(listing)
    } catch (error) {
      if (isNotFound(error)) {
        res.status(404).json({ error: 'Listing not found' })
        return
      }
      throw error
    }
  }),
)

// DELETE /api/listings/:id
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = parseId(req.params.id)
    if (id === null) {
      res.status(400).json({ error: 'Listing id must be a positive number' })
      return
    }

    try {
      await prisma.listing.delete({ where: { id } })
      res.status(204).end()
    } catch (error) {
      if (isNotFound(error)) {
        res.status(404).json({ error: 'Listing not found' })
        return
      }
      throw error
    }
  }),
)

export default router
