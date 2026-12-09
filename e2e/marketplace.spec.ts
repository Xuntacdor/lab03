import { expect, test } from '@playwright/test'

test('a visitor can post, find and delete a listing', async ({ page }) => {
  const title = `E2E desk lamp ${Date.now()}`

  await page.goto('/')

  await page.getByLabel('Title', { exact: true }).fill(title)
  await page
    .getByLabel(/Description/)
    .fill('Bought last semester, still works.')
  await page.getByLabel('Price (VND)', { exact: true }).fill('120000')
  await page.getByLabel('Category', { exact: true }).selectOption('furniture')
  await page.getByRole('button', { name: 'Post listing' }).click()

  const card = page.getByRole('article').filter({ hasText: title })
  await expect(card).toBeVisible()
  await expect(card.getByText(/120\.000/)).toBeVisible()

  page.on('dialog', (dialog) => void dialog.accept())
  await card.getByRole('button', { name: 'Delete' }).click()

  await expect(
    page.getByRole('article').filter({ hasText: title }),
  ).toHaveCount(0)
})

test('a visitor opens a listing and sees the seller contact', async ({
  page,
}) => {
  const title = `E2E detail chair ${Date.now()}`

  await page.goto('/')

  await page.getByLabel('Title', { exact: true }).fill(title)
  await page
    .getByLabel(/Description/)
    .fill('Solid wooden chair, one wobbly leg.')
  await page.getByLabel('Price (VND)', { exact: true }).fill('75000')
  await page.getByLabel('Category', { exact: true }).selectOption('furniture')
  await page.getByLabel(/Seller name/).fill('Linh')
  await page.getByLabel(/^Contact/).fill('linh@example.com')
  await page.getByRole('button', { name: 'Post listing' }).click()

  await page.getByRole('link', { name: title }).click()

  await expect(page).toHaveURL(/\/listings\/\d+$/)
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await expect(
    page.getByText('Solid wooden chair, one wobbly leg.'),
  ).toBeVisible()
  await expect(page.getByText('Linh', { exact: true })).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'linh@example.com' }),
  ).toHaveAttribute('href', 'mailto:linh@example.com')

  page.on('dialog', (dialog) => void dialog.accept())
  await page.goto('/')
  await page
    .getByRole('article')
    .filter({ hasText: title })
    .getByRole('button', { name: 'Delete' })
    .click()

  await expect(
    page.getByRole('article').filter({ hasText: title }),
  ).toHaveCount(0)
})

test('a visitor saves a listing and filters to saved items', async ({
  page,
}) => {
  const title = `E2E saved mug ${Date.now()}`

  await page.goto('/')

  await page.getByLabel('Title', { exact: true }).fill(title)
  await page.getByLabel('Price (VND)', { exact: true }).fill('30000')
  await page.getByLabel('Category', { exact: true }).selectOption('other')
  await page.getByRole('button', { name: 'Post listing' }).click()

  const card = page.getByRole('article').filter({ hasText: title })
  await card.getByRole('button', { name: 'Save' }).click()
  await expect(card.getByRole('button', { name: 'Saved' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await page.getByRole('button', { name: 'Saved only' }).click()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(card).toBeVisible()

  await page.reload()
  await expect(card.getByRole('button', { name: 'Saved' })).toBeVisible()

  await page.getByRole('button', { name: 'Saved only' }).click()
  await card.getByRole('button', { name: 'Saved' }).click()
  await expect(page.getByText('No saved listings yet.')).toBeVisible()
  await expect(
    page.getByRole('article').filter({ hasText: title }),
  ).toHaveCount(0)

  await page.getByRole('button', { name: 'Saved only' }).click()
  page.on('dialog', (dialog) => void dialog.accept())
  await page
    .getByRole('article')
    .filter({ hasText: title })
    .getByRole('button', { name: 'Delete' })
    .click()
  await expect(
    page.getByRole('article').filter({ hasText: title }),
  ).toHaveCount(0)
})
