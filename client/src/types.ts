export const CATEGORIES = [
  'books',
  'electronics',
  'furniture',
  'clothing',
  'other',
] as const

export type Category = (typeof CATEGORIES)[number]

export const STATUSES = ['available', 'reserved', 'sold'] as const

export type Status = (typeof STATUSES)[number]

export type Listing = {
  id: number
  title: string
  description: string
  price: number
  category: Category
  status: Status
  imageUrl: string | null
  sellerName: string | null
  contact: string | null
  createdAt: string
  updatedAt: string
}

export type ListingInput = {
  title: string
  description: string
  price: number
  category: Category
  status: Status
  imageUrl: string
  sellerName: string
  contact: string
}
