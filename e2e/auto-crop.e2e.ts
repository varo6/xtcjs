// Per-page auto-cropping, edge-text stripping, sideways wide spreads, and
// the live preview that shows all three before converting.
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { convert, inkFraction, makeCbz, makeComicPage, makePng, openHarness, samePageBytes } from './support'

test.beforeEach(async ({ page }) => openHarness(page))

/** Portrait page: sparse running title, bordered panel block, page number. */
function panelPage(): Buffer {
  return makePng(600, 900, [
    [200, 40, 40, 18], [280, 40, 40, 18], [360, 40, 40, 18],
    [80, 180, 440, 640],
    [280, 860, 40, 20],
  ])
}

const portraitAutoCrop = {
  device: 'X4', orientation: 'portrait', splitMode: 'nosplit', firstPageIsCover: false,
} as const

test.describe('per-page auto-crop', () => {
  test('stripping edge text lets the panel fill the screen', async ({ page }) => {
    const comic = await makeCbz([panelPage()], null, 'panel.cbz')

    const stripped = await convert(page, comic, { ...portraitAutoCrop, autoCrop: true, stripEdgeText: true })
    const unstripped = await convert(page, comic, { ...portraitAutoCrop, autoCrop: true, stripEdgeText: false })
    const uncropped = await convert(page, comic, { ...portraitAutoCrop, autoCrop: false })

    expect(stripped.pageCount).toBe(1)
    expect(inkFraction(stripped.xtc.pageData[0]), 'panel fills the screen once margins/titles are cut')
      .toBeGreaterThan(0.8)
    expect(inkFraction(unstripped.xtc.pageData[0]), 'titles/page numbers still occupy screen space')
      .toBeLessThan(0.7)
    expect(inkFraction(uncropped.xtc.pageData[0]), 'blank margins waste most of the screen')
      .toBeLessThan(inkFraction(unstripped.xtc.pageData[0]))

    const fallback = await convert(
      page, comic,
      { ...portraitAutoCrop, autoCrop: true, stripEdgeText: true },
      'main-thread',
    )
    expect(fallback.workersCreated).toBe(0)
    expect(samePageBytes(fallback.xtc.pageData[0], stripped.xtc.pageData[0]),
      'worker and main-thread auto-crop differ').toBe(true)
  })

  test('wide spreads fill a portrait screen sideways when rotated', async ({ page }) => {
    const comic = await makeCbz([makeComicPage()], null, 'spread.cbz')
    const base = { device: 'X4', orientation: 'portrait', splitMode: 'nosplit', firstPageIsCover: false } as const

    const rotated = await convert(page, comic, { ...base, rotateWideSpreads: true })
    const upright = await convert(page, comic, { ...base, rotateWideSpreads: false })

    expect(rotated.pageCount).toBe(1)
    expect(upright.pageCount).toBe(1)
    expect(
      inkFraction(rotated.xtc.pageData[0]),
      'sideways spread uses far more of the portrait screen than letterboxing',
    ).toBeGreaterThan(inkFraction(upright.xtc.pageData[0]) + 0.1)
  })
})

async function uploadForPreview(page: Page): Promise<void> {
  const comic = await makeCbz([panelPage(), panelPage()], null, 'preview.cbz')
  await page.goto('/')
  await page.locator('input[type="file"]').setInputFiles({
    name: comic.name,
    mimeType: 'application/vnd.comicbook+zip',
    buffer: Buffer.from(comic.bytes),
  })
}

test('comics default to the X4 portrait auto-crop setup', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#targetDevice')).toHaveValue('X4')
  await expect(page.locator('#orientation')).toHaveValue('portrait')
})

test('live preview renders the page, its crop area, and page navigation', async ({ page }) => {
  await uploadForPreview(page)

  await expect(page.locator('.live-preview-canvas')).toBeVisible()
  await expect(page.locator('.live-preview-meta')).toContainText('001.png')
  await expect(page.locator('.live-preview-meta')).toContainText('keeping 448×648')

  await page.getByLabel('Show crop area on original').check()
  await expect(page.locator('.live-preview-cropbox')).toBeVisible()

  await page.getByLabel('Show crop area on original').uncheck()
  await page.getByRole('button', { name: 'Next page' }).click()
  await expect(page.locator('.live-preview-meta')).toContainText('002.png')
})
