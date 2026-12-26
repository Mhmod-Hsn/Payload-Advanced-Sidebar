import { expect, test } from '@playwright/test'

// The demo shares one account and its saved sidebar tab across browser contexts.
test.describe.configure({ mode: 'default' })
test('renders the custom sidebar inside the Payload admin', async ({ page }) => {
  await page.goto('/admin')
  const nav = page.locator('.nav__wrap')
  await expect(nav.getByRole('link', { name: 'Custom Dashboard' })).toHaveAttribute(
    'href',
    '/admin/custom-dashboard',
  )
  const toggle = nav.getByRole('button', { name: 'E-commerce' })
  const bounds = await nav.boundingBox()
  const row = await toggle.boundingBox()
  expect(row!.width).toBeGreaterThan(bounds!.width * 0.85)
  expect(row!.x - bounds!.x).toBeCloseTo(bounds!.x + bounds!.width - row!.x - row!.width, 0)
  await toggle.click()
  await expect(nav.getByText('Orders')).toBeVisible()
  await nav.getByText('Orders').click()
  await expect(page).toHaveURL(/\/admin\/collections\/orders/)
  await expect(nav.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
  await toggle.click()
  await expect(nav.getByText('Orders')).toBeHidden()
})

test('adapts to live theme and density changes without closing groups', async ({ page }) => {
  await page.goto('/admin')
  const menu = page.locator('.advanced-sidebar')
  const home = menu.getByRole('link', { name: 'Home' })
  const group = menu.getByRole('button', { name: 'E-commerce' })
  await group.click()
  const orders = menu.getByRole('link', { name: 'Orders' })
  await expect(orders).toBeVisible()
  const root = page.locator('html')
  await page.getByRole('button', { name: /^Account:/ }).click()
  await page.getByText('Settings', { exact: true }).hover()
  await page.getByText('Payload Default', { exact: true }).click()
  await expect(root).toHaveAttribute('data-admin-theme', 'payload')
  await page.getByText('Light Cream', { exact: true }).click()
  await expect(root).toHaveAttribute('data-admin-theme', 'light-cream')
  for (const density of ['Compact', 'Comfortable', 'Compact']) {
    await page.getByText(density, { exact: true }).click()
    await expect(root).toHaveAttribute('data-density', density.toLowerCase())
    for (const row of [home, group, orders]) {
      await expect(row).toHaveCSS('font-size', density === 'Compact' ? '11px' : '14px')
      await expect(row).toHaveCSS('height', density === 'Compact' ? '24px' : '40px')
      await expect(row.locator('svg').first()).toHaveCSS(
        'width',
        density === 'Compact' ? '13.75px' : '17.5px',
      )
    }
  }
  await page.getByText('Payload Default', { exact: true }).click()
  await page.getByRole('heading', { name: /Welcome/ }).click()
  await expect(orders).toBeVisible()
  await page.addStyleTag({
    content: `
    html:root { --color-text: #133d36; --color-icon: #13765b; --color-bg-secondary: #e0efe7;
      --color-bg-selected: #b0e6cf; --color-text-selected: #123456; --color-icon-selected: #245678; }
  `,
  })
  await group.hover()
  await expect(group).toHaveCSS('background-color', 'rgb(224, 239, 231)')
  await expect(home).toHaveCSS('background-color', 'rgb(176, 230, 207)')
  await expect(home).toHaveCSS('color', 'rgb(18, 52, 86)')
  await expect(home.locator('svg')).toHaveCSS('color', 'rgb(36, 86, 120)')
  await expect(orders).toHaveCSS('color', 'rgb(19, 61, 54)')
  await expect(orders.locator('svg')).toHaveCSS('color', 'rgb(19, 118, 91)')
  await page.reload()
  await expect(root).toHaveAttribute('data-density', 'compact')
  await expect(root).toHaveAttribute('data-admin-theme', 'payload')
})

test('switches between native hierarchy tabs and restores the saved selection', async ({
  page,
}) => {
  await page.goto('/admin')
  const nav = page.locator('.nav__wrap')
  const folders = nav.getByRole('tab', { name: 'Folders' })
  const tags = nav.getByRole('tab', { name: 'Tags' })
  const collections = nav.getByRole('tab', { name: 'Collections' })
  try {
    await folders.click()
    await expect(nav.getByText('Editorial', { exact: true })).toBeVisible()
    await tags.click()
    await expect(nav.getByText('Featured', { exact: true })).toBeVisible()
    await page.reload()
    await expect(tags).toHaveAttribute('aria-selected', 'true')
    await expect(nav.getByText('Featured', { exact: true })).toBeVisible()
  } finally {
    await collections.click()
  }
  await expect(nav.getByRole('link', { name: 'Home' })).toBeVisible()
})
