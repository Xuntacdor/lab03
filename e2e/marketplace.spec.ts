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
