// What happens around a conversion: leaving it, workers that never start, and PDFs read back to back.
import { expect, test, type Page } from '@playwright/test'
import { makeCbz, makeComicPage, makePdf, makePng, type Source } from './support'

const upload = ({ name, bytes }: Source) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.from(bytes) })

async function startConversion(page: Page, source: Source) {
  await page.locator('input[type="file"]').setInputFiles(upload(source))
  await page.getByRole('button', { name: /convert/i }).click()
}

test('starting a conversion stops the one left behind on another page', async ({ page }) => {
  // Every page takes at least 200 ms, so the first book is still converting when the second starts.
  await page.addInitScript(() => {
    const post = Worker.prototype.postMessage
    Worker.prototype.postMessage = function (...args: [unknown, never]) {
      const html = document.documentElement
      html.dataset.jobs = String(Number(html.dataset.jobs ?? 0) + 1)
      setTimeout(() => post.apply(this, args), 200)
    }
  })
  const pages = Array.from({ length: 80 }, () => makePng(480, 800, [[0, 0, 240, 400]]))

  await page.goto('/')
  await startConversion(page, await makeCbz(pages, null, 'left-behind.cbz'))
  await expect.poll(() => page.workers().length).toBeGreaterThan(0)

  await page.locator('.nav-tab[href="/pdf"]').click()
  await page.locator('.nav-tab[href="/"]').click()
  await startConversion(page, await makeCbz([makeComicPage(true)], null, 'second.cbz'))

  await expect(page.locator('.result-item .name')).toHaveText(['second.xtc'])
  await expect.poll(() => page.workers().length).toBe(0)
  expect(Number(await page.locator('html').getAttribute('data-jobs')), 'pages sent to workers').toBeLessThan(80)
  await page.reload()
  await expect(page.getByText('Recovered 1 file from previous session')).toBeVisible()
  await expect(page.locator('.result-item .name')).toHaveText(['second.xtc'])
})

test('page workers that fail to start leave the conversion to the main thread', async ({ page }) => {
  await page.addInitScript(() => {
    window.Worker = class extends EventTarget {
      onerror?: (event: ErrorEvent) => void
      constructor() {
        super()
        setTimeout(() => this.onerror?.(new ErrorEvent('error')))
      }
      postMessage() {}
      terminate() {}
    } as unknown as typeof Worker
  })
  await page.goto('/')
  await startConversion(page, await makeCbz([makeComicPage(true)], null, 'no-workers.cbz'))
  await expect(page.locator('.result-item .name')).toHaveText(['no-workers.xtc'])
  await expect(page.locator('.result-item.error')).toHaveCount(0)
})

test('a PDF converts while the PDF left on another page is being closed', async ({ page }) => {
  await page.addInitScript(() => {
    // A busy PDF.js worker answers "Terminate" late, and a large second file takes a while to read.
    const post = Worker.prototype.postMessage
    Worker.prototype.postMessage = function (...args: [{ action?: string }, never]) {
      setTimeout(() => post.apply(this, args), args[0]?.action === 'Terminate' ? 1500 : 0)
    }
    const read = Blob.prototype.arrayBuffer
    Blob.prototype.arrayBuffer = async function () {
      await new Promise((resolve) => setTimeout(resolve, 800))
      return read.call(this)
    }
  })
  const png = makePng(480, 800, [[0, 0, 240, 400]])

  await page.goto('/pdf')
  await startConversion(page, await makePdf(Array.from({ length: 80 }, () => png), 'left-behind.pdf'))
  await expect(page.locator('.progress-percent')).not.toHaveText('0%')
  await page.locator('.nav-tab[href="/"]').click()
  await page.locator('.nav-tab[href="/pdf"]').click()
  await startConversion(page, await makePdf([png], 'second.pdf'))

  await expect(page.locator('.result-item .name')).toHaveText(['second.xtc'])
  await expect(page.locator('.result-item.error')).toHaveCount(0)
})

test('picking a second PDF while the first is being counted shows the second count', async ({ page }) => {
  const long = await makePdf(Array.from({ length: 30 }, () => makePng(480, 800, [[0, 0, 240, 400]])), 'long.pdf')
  const short = await makePdf([makePng(480, 800, [[0, 0, 240, 400]])], 'short.pdf')

  await page.goto('/merge')
  await page.getByRole('button', { name: 'Split', exact: true }).click()
  const input = page.locator('#merge-file-input')
  await input.setInputFiles(upload(short))
  await expect(page.getByText('Total pages: 1')).toBeVisible()
  for (let i = 0; i < 3; i++) {
    await input.setInputFiles(upload(long))
    await input.setInputFiles(upload(short))
  }
  await expect(page.getByText('Total pages: 1')).toBeVisible()
  await input.setInputFiles(upload(long))
  await expect(page.getByText('Total pages: 30')).toBeVisible()
})
