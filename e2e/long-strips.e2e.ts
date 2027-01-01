// A webtoon page is one long vertical strip. Every part of it must reach the output, in order.
import { expect, test } from '@playwright/test'
import { convert, inkFraction, makeCbz, makePng, openHarness } from './support'

test('long vertical strips keep every row, in reading order', async ({ page }) => {
  await openHarness(page)
  // 800x20000 needs 44 segments of 480 rows, more than the alphabet has letters.
  // Each strip is a black wedge: every 200 rows the bar gets wider, and the second strip is its negative.
  const steps = Array.from({ length: 100 }, (_, i) => i)
  const widening = makePng(800, 20000, steps.map((i) => [0, i * 200, (i + 1) * 8, 200]))
  const narrowing = makePng(800, 20000, steps.map((i) => [0, i * 200, 800 - (i + 1) * 8, 200]))
  const source = await makeCbz([widening, narrowing], null, 'webtoon.cbz')

  const worker = await convert(page, source, { firstPageIsCover: false })
  expect(worker.pageCount).toBe(88)
  const ink = worker.xtc.pageData.map(inkFraction)
  for (let i = 1; i < 44; i++) {
    expect(ink[i], `strip 1, page ${i + 1}`).toBeGreaterThan(ink[i - 1])
    expect(ink[44 + i], `strip 2, page ${i + 1}`).toBeLessThan(ink[44 + i - 1])
  }

  const main = await convert(page, source, { firstPageIsCover: false }, 'main-thread')
  expect(main.sha256).toBe(worker.sha256)
})
