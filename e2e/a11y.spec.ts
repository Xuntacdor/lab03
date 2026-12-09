import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('the marketplace has no serious accessibility violations', async ({
  page,
}) => {
  await page.goto('/')

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze()

  const blocking = results.violations.filter(
    (violation) =>
      violation.impact === 'serious' || violation.impact === 'critical',
  )

  expect(
    blocking.map((violation) => ({
      id: violation.id,
      help: violation.help,
      nodes: violation.nodes.map((node) => node.target.join(' ')),
    })),
  ).toEqual([])
})

test('the marketplace works at 375px without horizontal scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 740 })
  await page.goto('/')

  await expect(page.getByLabel('Title', { exact: true })).toBeVisible()
  await expect(
    page.getByLabel('Filter by category', { exact: true }),
  ).toBeVisible()
  await expect(page.getByLabel('Search listings')).toBeVisible()

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow).toBe(false)
})
