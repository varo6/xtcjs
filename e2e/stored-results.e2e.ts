// Results live in real IndexedDB; removing one must survive a reload.
import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { makeCbz, makeComicPage, type Source } from './support'

async function convertThroughUi(page: Page, files: Source[]) {
  await page.locator('input[type="file"]').setInputFiles(files.map((file) => ({
    name: file.name, mimeType: 'application/vnd.comicbook+zip', buffer: Buffer.from(file.bytes),
  })))
  await page.getByRole('button', { name: /convert/i }).click()
  await expect(page.locator('.result-item')).toHaveCount(files.length)
}

test('stored results persist across reload and removal persists too', async ({ page }) => {
  const portrait = makeComicPage(true)
  const keep = await makeCbz([portrait], null, 'keep.cbz')
  const drop = await makeCbz([portrait], null, 'drop.cbz')

  await page.goto('/')
  await convertThroughUi(page, [keep, drop])

  await page.reload()
  await expect(page.getByText('Recovered 2 files from previous session')).toBeVisible()
  await expect(page.locator('.result-item')).toHaveCount(2)
  await expect(page.locator('.result-item .name').filter({ hasText: 'keep.xtc' })).toHaveCount(1)
  await expect(page.locator('.result-item .name').filter({ hasText: 'drop.xtc' })).toHaveCount(1)

  await page.getByRole('button', { name: 'Remove drop.xtc' }).click()
  await expect(page.locator('.result-item .name')).toHaveText(['keep.xtc'])

  await page.reload()
  await expect(page.getByText('Recovered 1 file from previous session')).toBeVisible()
  await expect(page.locator('.result-item .name')).toHaveText(['keep.xtc'])
})

test('removing the last stored result leaves nothing after reload', async ({ page }) => {
  const only = await makeCbz([makeComicPage(true)], null, 'only.cbz')

  await page.goto('/')
  await convertThroughUi(page, [only])
  await page.getByRole('button', { name: 'Remove only.xtc' }).click()
  await expect(page.locator('.result-item')).toHaveCount(0)

  await page.reload()
  await expect(page.locator('.recovered-notice')).toHaveCount(0)
  await expect(page.locator('.result-item')).toHaveCount(0)
})

test('a result the browser cannot store stays downloadable and says so', async ({ page }) => {
  await page.addInitScript(() => {
    IDBObjectStore.prototype.add = () => { throw new DOMException('full', 'QuotaExceededError') }
  })
  await page.goto('/')
  await convertThroughUi(page, [await makeCbz([makeComicPage(true)], null, 'full.cbz')])
  await expect(page.getByText('Not saved in this browser.')).toBeVisible()

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download', exact: true }).click(),
  ])
  const bytes = await readFile(await download.path())
  expect(bytes.subarray(0, 4).toString('latin1')).toBe('XTC\0')
})

test('a browser that refuses Blobs in IndexedDB still keeps the result', async ({ page }) => {
  // Safari private windows do this.
  await page.addInitScript(() => {
    const add = IDBObjectStore.prototype.add
    IDBObjectStore.prototype.add = function (value, key) {
      if (value.data instanceof Blob) throw new DOMException('no blobs', 'DataCloneError')
      return add.call(this, value, key)
    }
  })
  await page.goto('/')
  await convertThroughUi(page, [await makeCbz([makeComicPage(true)], null, 'private.cbz')])
  await expect(page.getByText('Not saved in this browser.')).toHaveCount(0)

  await page.reload()
  await expect(page.getByText('Recovered 1 file from previous session')).toBeVisible()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download', exact: true }).click(),
  ])
  expect((await readFile(await download.path())).subarray(0, 4).toString('latin1')).toBe('XTC\0')
})
