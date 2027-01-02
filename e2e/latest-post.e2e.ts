import { expect, test } from '@playwright/test'

test('the converter announces the newest blog post', async ({ page }) => {
  await page.goto('/blog')
  const newest = await page.locator('.journal-card h2').first().innerText()

  await page.goto('/')
  await page.locator('.announcement').getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(newest)
})
