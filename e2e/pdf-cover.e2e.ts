import { expect, test } from '@playwright/test'
import { makeComicPage, makePdf } from './support'

test('a PDF can start without a cover, and its preview says it shows samples', async ({ page }) => {
  await page.goto('/pdf')
  const pdf = await makePdf([makeComicPage(true), makeComicPage(true), makeComicPage(true)], 'scan.pdf')
  await page.locator('input[type="file"]').first().setInputFiles({ name: pdf.name, mimeType: 'application/pdf', buffer: Buffer.from(pdf.bytes) })
  await page.getByRole('button', { name: /advanced/i }).click()
  await page.getByLabel('Treat first page as cover').uncheck()
  await page.getByRole('button', { name: /^convert/i }).click()
  // Three pages of three strips; with a cover the first page would stay whole and give seven.
  await expect(page.locator('.result-item')).toContainText('9 pages')
  await page.locator('.result-item').getByRole('button', { name: 'Preview' }).click()
  await expect(page.getByRole('heading', { name: 'Preview samples' })).toBeVisible()
})
