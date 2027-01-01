import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { convert, makeCbz, makeComicPage, makeImage, openHarness } from './support'
import JSZip from 'jszip'

// Lossless copy of makeComicPage(), made with `cjxl -d 0`.
const jxl = readFileSync(new URL('./fixtures/comic-page.jxl', import.meta.url))

async function makeJxlCbz() {
  const zip = new JSZip()
  zip.file('001.jxl', jxl).file('002.png', makeComicPage()).file('003.jxl', jxl)
  return { name: 'fixture.cbz', type: 'cbz' as const, bytes: await zip.generateAsync({ type: 'uint8array' }) }
}

for (const pipeline of ['worker', 'main-thread'] as const) {
  test(`JPEG XL pages convert like the same PNG pages (${pipeline})`, async ({ page }) => {
    await openHarness(page)
    const png = makeComicPage()
    const expected = await convert(page, await makeCbz([png, png, png], null), {}, pipeline)
    expect((await convert(page, await makeJxlCbz(), {}, pipeline)).sha256).toBe(expected.sha256)
  })
}

test('a browser without JPEG XL says so instead of dropping the pages', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLImageElement.prototype.decode = () => Promise.reject(new DOMException('The source image cannot be decoded.', 'EncodingError'))
  })
  await openHarness(page)
  await expect(convert(page, await makeJxlCbz())).rejects.toThrow('This browser cannot decode JPEG XL pages (001.jxl)')
  await expect(convert(page, makeImage(jxl, 'photo.jxl'))).rejects.toThrow('This browser cannot decode JPEG XL pages (photo.jxl)')
})
