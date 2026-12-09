const vnd = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

export function formatPrice(price: number): string {
  return vnd.format(price)
}

// Email addresses get a mailto: link; anything else is treated as a phone number.
export function contactHref(contact: string): string {
  if (contact.includes('@')) return `mailto:${contact}`
  return `tel:${contact.replace(/[^\d+]/g, '')}`
}
