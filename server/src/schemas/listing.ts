import { z } from 'zod'

export const CATEGORIES = [
  'books',
  'electronics',
  'furniture',
  'clothing',
  'other',
] as const

export const STATUSES = ['available', 'reserved', 'sold'] as const

const categorySchema = z.enum(CATEGORIES, {
  errorMap: () => ({
    message: `Category must be one of: ${CATEGORIES.join(', ')}`,
  }),
})

const statusSchema = z.enum(STATUSES, {
  errorMap: () => ({
    message: `Status must be one of: ${STATUSES.join(', ')}`,
  }),
})

const imageUrlSchema = z
  .string()
  .trim()
  .max(500, { message: 'Image URL must be 500 characters or fewer' })
  .refine(
    (value) => value === '' || /^https?:\/\//i.test(value),
    { message: 'Image URL must start with http:// or https://' },
  )
  .refine(
    (value) => value === '' || z.string().url().safeParse(value).success,
    { message: 'Image URL must be a valid URL' },
  )
  .optional()
  .default('')

export const createListingSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, { message: 'Title is required' })
    .max(100, { message: 'Title must be 100 characters or fewer' }),
  description: z
    .string()
    .trim()
    .max(1000, { message: 'Description must be 1000 characters or fewer' })
    .default(''),
  price: z.coerce
    .number({ invalid_type_error: 'Price must be a number' })
    .int({ message: 'Price must be a whole number' })
    .min(0, { message: 'Price cannot be negative' })
    .max(1_000_000_000, { message: 'Price is too large' }),
  category: categorySchema,
  status: statusSchema.default('available'),
  imageUrl: imageUrlSchema,
})

export const updateListingSchema = createListingSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Provide at least one field to update',
  })
