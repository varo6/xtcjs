// Merge / Split with reader files, through the real page. Replaces scripts/merge-xtch.browser.ts from PR #54.
import { readFileSync } from 'node:fs'
import JSZip from 'jszip'
import { expect, test, type Page } from '@playwright/test'
import { buildXtcFromBuffers } from '../src/lib/xtc-format'
import { parseXtcFile } from '../src/lib/xtc-reader'
import { makePdf, makePng, toArrayBuffer } from './support'

function xthPage(width: number, height: number, fill: number): ArrayBuffer {
  const size = Math.ceil(height / 8) * width * 2
  const data = new ArrayBuffer(22 + size)
  const bytes = new Uint8Array(data)
  bytes.set([0x58, 0x54, 0x48, 0])
  const view = new DataView(data)
  view.setUint16(4, width, true)
  view.setUint16(6, height, true)
  view.setUint32(10, size, true)
  bytes.fill(fill, 22)
  return data
}

async function xtch(name: string, fills: number[], width = 480, height = 800) {
  const data = await buildXtcFromBuffers(fills.map((fill) => xthPage(width, height, fill)), { is2bit: true })
  return { name, mimeType: 'application/octet-stream', buffer: Buffer.from(data) }
}

async function downloaded(page: Page, click: () => Promise<void>) {
  const download = page.waitForEvent('download')
  await click()
  const file = await download
  return { name: file.suggestedFilename(), data: readFileSync(await file.path()) }
}

test('merges XTCH files from the picker into one XTCH with a chapter per file', async ({ page }) => {
  await page.goto('/merge')
  await page.locator('.mode-toggle button', { hasText: 'Merge' }).click()
  await page.locator('#merge-file-input').setInputFiles([await xtch('Chương 1.xtch', [0x00, 0xff]), await xtch('Chương 2.xtch', [0x0f, 0xf0, 0x55])])
  await expect(page.locator('.file-item')).toHaveCount(2)
  await page.getByLabel('Create a chapter for each file').check()
  await page.locator('.action-section .btn-convert').click()
  const { name, data } = await downloaded(page, () => page.locator('.result-item .btn-download').click())
  const parsed = await parseXtcFile(toArrayBuffer(data))
  expect(name).toBe('merged.xtch')
  expect(parsed.header.is2bit).toBe(true)
  expect(parsed.header.pageCount).toBe(5)
  expect(parsed.metadata?.toc).toEqual([
    { title: 'Chương 1', startPage: 1, endPage: 2 },
    { title: 'Chương 2', startPage: 3, endPage: 5 },
  ])
  expect(parsed.entries.every((entry) => entry.width === 480 && entry.height === 800)).toBe(true)
})

test('accepts a dropped XTCH file and splits it keeping bit depth and X3 page size', async ({ page }) => {
  await page.goto('/merge')
  const file = await xtch('volume.xtch', [1, 2, 3, 4], 528, 792)
  const transfer = await page.evaluateHandle((bytes) => {
    const dt = new DataTransfer()
    dt.items.add(new File([new Uint8Array(bytes)], 'volume.xtch'))
    return dt
  }, [...file.buffer])
  await page.dispatchEvent('.dropzone', 'drop', { dataTransfer: transfer })
  await expect(page.locator('.page-info')).toContainText('4')
  await page.fill('#rangesInput', '1-1, 2-4')
  await page.locator('.action-section .btn-convert').click()
  await expect(page.locator('.result-item')).toHaveCount(2)
  const { name, data } = await downloaded(page, () => page.locator('.result-item .btn-download').nth(1).click())
  const parsed = await parseXtcFile(toArrayBuffer(data))
  expect(name).toBe('volume_part2.xtch')
  expect(parsed.header.is2bit).toBe(true)
  expect(parsed.entries.map((entry) => [entry.width, entry.height])).toEqual([[528, 792], [528, 792], [528, 792]])
})

test('exports XTCH pages to CBZ with four grey levels', async ({ page }) => {
  await page.goto('/merge')
  // 0x0f in both planes: half of each byte is level 3 (black), half level 0 (white).
  await page.locator('#merge-file-input').setInputFiles([await xtch('grey.xtch', [0x0f])])
  await page.selectOption('#outputFormat', 'cbz')
  await page.fill('#rangesInput', '1')
  await page.locator('.action-section .btn-convert').click()
  const { name, data } = await downloaded(page, () => page.locator('.result-item .btn-download').click())
  expect(name).toBe('grey_part1.cbz')
  const zip = await JSZip.loadAsync(data)
  expect(Object.keys(zip.files)).toEqual(['00001.png'])
})

test('sends split PDF parts to the PDF converter', async ({ page }) => {
  const source = await makePdf([makePng(480, 800, []), makePng(480, 800, [])], 'paper.pdf')
  await page.goto('/merge')
  await page.locator('#merge-file-input').setInputFiles([{ name: source.name, mimeType: 'application/pdf', buffer: Buffer.from(source.bytes) }])
  await page.fill('#rangesInput', '1, 2')
  await page.locator('.action-section .btn-convert').click()
  await expect(page.locator('.result-item')).toHaveCount(2)
  await page.getByRole('button', { name: /^Convert .*to XTC$/ }).click()
  await expect(page).toHaveURL(/\/pdf$/)
  await expect(page.locator('.file-item')).toHaveCount(2)
})
