import { expect, test } from 'bun:test'
import { calculateOverlapSegments, calculateSpreadSegments, findAutoCropBounds, shouldSplitPage, type PixelData } from './image'

function makePixelData(width: number, height: number, rects: Array<[number, number, number, number]>): PixelData {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i + 1] = data[i + 2] = 255
    data[i + 3] = 255
  }
  for (const [rx, ry, rw, rh] of rects) {
    for (let y = ry; y < Math.min(ry + rh, height); y++) {
      const row = y * width * 4
      for (let x = rx; x < Math.min(rx + rw, width); x++) {
        const offset = row + x * 4
        data[offset] = data[offset + 1] = data[offset + 2] = 0
      }
    }
  }
  return { data, width, height }
}

// Panel with a running-title-like band above it and a page-number-like mark below.
// The title band is sparse strokes (low average density), like real text.
const PANEL_PAGE = makePixelData(600, 900, [
  [200, 40, 40, 18],
  [280, 40, 40, 18],
  [360, 40, 40, 18],
  [80, 180, 440, 640],
  [280, 860, 40, 20],
])

test('auto-crop trims blank margins around the panel', () => {
  const bounds = findAutoCropBounds(PANEL_PAGE)
  // Without edge stripping the title and page number still count as content.
  expect(bounds).toEqual({ x: 76, y: 36, width: 448, height: 848 })
})

test('auto-crop strips edge titles and page numbers when asked', () => {
  const bounds = findAutoCropBounds(PANEL_PAGE, { stripEdgeText: true })
  expect(bounds).toEqual({ x: 76, y: 176, width: 448, height: 648 })
})

test('auto-crop returns null for a blank page', () => {
  expect(findAutoCropBounds(makePixelData(100, 100, []))).toBeNull()
})

test('auto-crop keeps full-bleed pages whole', () => {
  expect(findAutoCropBounds(makePixelData(200, 300, [[0, 0, 200, 300]]), { stripEdgeText: true }))
    .toEqual({ x: 0, y: 0, width: 200, height: 300 })
})

test('auto-crop never strips the only content on a sparse page', () => {
  // A small spot illustration: edge-like by density, but there is no panel body below it.
  const bounds = findAutoCropBounds(makePixelData(600, 900, [[250, 400, 100, 60]]), { stripEdgeText: true })
  expect(bounds).toEqual({ x: 246, y: 396, width: 108, height: 68 })
})

test('auto-crop ignores dust specks above the panel', () => {
  const page = makePixelData(600, 900, [
    [10, 10, 3, 2],
    [80, 180, 440, 640],
  ])
  const bounds = findAutoCropBounds(page, { stripEdgeText: true })
  expect(bounds?.y).toBe(176)
})

test('splits portrait pages only for four-page paper mode', () => {
  expect(shouldSplitPage(1200, 1800, 'portrait', 'fourway')).toBe(true)
  expect(shouldSplitPage(1200, 1800, 'portrait', 'nosplit')).toBe(false)
})

test('preserves landscape split rules', () => {
  expect(shouldSplitPage(1200, 1800, 'landscape', 'overlap')).toBe(true)
  expect(shouldSplitPage(1800, 1200, 'landscape', 'overlap')).toBe(false)
})

test('splits wide manga pages only when spread splitting is enabled', () => {
  expect(shouldSplitPage(1643, 1200, 'landscape', 'overlap', true)).toBe(true)
  expect(shouldSplitPage(1643, 1200, 'landscape', 'split', true)).toBe(true)
  expect(shouldSplitPage(1643, 1200, 'landscape', 'nosplit', true)).toBe(false)
  expect(shouldSplitPage(1643, 1200, 'portrait', 'overlap', true)).toBe(false)
  expect(shouldSplitPage(1643, 1200, 'landscape', 'fourway', true)).toBe(false)
  expect(shouldSplitPage(1643, 1200, 'landscape', 'overlap', false)).toBe(false)
})

test('enlarges the reported spread in right-to-left, top-to-bottom order', () => {
  const segments = calculateSpreadSegments(1643, 1200, 'overlap')
  expect(segments).toHaveLength(6)
  expect(segments.slice(0, 3)).toEqual(
    calculateOverlapSegments(822, 1200).map(segment => ({ ...segment, x: 821 }))
  )
  expect(segments.slice(3)).toEqual(calculateOverlapSegments(821, 1200))
  for (const segment of segments) {
    expect(segment.x + segment.w).toBeLessThanOrEqual(1643)
    expect(segment.y + segment.h).toBeLessThanOrEqual(1200)
    expect(segment.w).toBeGreaterThan(0)
    expect(segment.h).toBeGreaterThan(0)
  }
})

test('half splitting covers every pixel of odd-sized spreads', () => {
  expect(calculateSpreadSegments(1643, 1201, 'split')).toEqual([
    { x: 821, y: 0, w: 822, h: 600 },
    { x: 821, y: 600, w: 822, h: 601 },
    { x: 0, y: 0, w: 821, h: 600 },
    { x: 0, y: 600, w: 821, h: 601 },
  ])
})

test('keeps other layouts out of the manga spread path', () => {
  expect(calculateSpreadSegments(835, 1200, 'overlap')).toEqual([])
  expect(calculateSpreadSegments(1200, 1200, 'overlap')).toEqual([])
  expect(calculateSpreadSegments(1643, 1200, 'nosplit')).toEqual([])
  expect(calculateSpreadSegments(1643, 1200, 'fourway')).toEqual([])
})

test('uses the selected panel aspect ratio for X3 spread crops', () => {
  const segments = calculateSpreadSegments(1643, 1200, 'overlap', 528, 792)
  expect(segments).toHaveLength(6)
  expect(segments[0].h).toBe(Math.floor(822 * 528 / 792))
  for (const column of [segments.slice(0, 3), segments.slice(3)]) {
    expect(column[0].y).toBe(0)
    expect(column[2].y + column[2].h).toBe(1200)
    expect(column[1].y).toBeLessThan(column[0].y + column[0].h)
    expect(column[2].y).toBeLessThan(column[1].y + column[1].h)
  }
})

test('does not crop outside unusually wide or one-pixel-high images', () => {
  for (const mode of ['overlap', 'split'] as const) {
    for (const [width, height] of [[8000, 1200], [3, 1]]) {
      const segments = calculateSpreadSegments(width, height, mode)
      for (const segment of segments) {
        expect(segment.x).toBeGreaterThanOrEqual(0)
        expect(segment.y).toBeGreaterThanOrEqual(0)
        expect(segment.w).toBeGreaterThan(0)
        expect(segment.h).toBeGreaterThan(0)
        expect(segment.x + segment.w).toBeLessThanOrEqual(width)
        expect(segment.y + segment.h).toBeLessThanOrEqual(height)
      }
    }
  }
})
