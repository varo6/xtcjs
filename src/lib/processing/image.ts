// Image processing functions for manga optimization

export interface ContentBounds {
  x: number
  y: number
  width: number
  height: number
}

/** Minimal structural view of ImageData, so tests can pass plain pixel arrays. */
export interface PixelData {
  data: ArrayLike<number>
  width: number
  height: number
}

/**
 * Convert image to grayscale using luminosity method
 */
export function toGrayscale(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  for (let i = 0; i < data.length; i += 4) {
    // Luminosity method - preserves perceived brightness
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    data[i] = data[i + 1] = data[i + 2] = gray;
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Apply contrast boost to improve manga readability
 */
export function applyContrast(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  level: number
): void {
  const blackCutoff = 3 * level;
  const whiteCutoff = 3 + 9 * level;

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Build histogram
  const histogram = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    histogram[gray]++;
  }

  // Find cutoff points
  const totalPixels = width * height;
  const blackThreshold = totalPixels * blackCutoff / 100;
  const whiteThreshold = totalPixels * whiteCutoff / 100;

  let blackPoint = 0;
  let whitePoint = 255;
  let count = 0;

  for (let i = 0; i < 256; i++) {
    count += histogram[i];
    if (count >= blackThreshold) {
      blackPoint = i;
      break;
    }
  }

  count = 0;
  for (let i = 255; i >= 0; i--) {
    count += histogram[i];
    if (count >= whiteThreshold) {
      whitePoint = i;
      break;
    }
  }

  // Apply contrast stretch
  const range = whitePoint - blackPoint;
  if (range > 0) {
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        let val = data[i + c];
        val = Math.max(0, Math.min(255, ((val - blackPoint) / range) * 255));
        data[i + c] = val;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Calculate overlapping segments for tall manga pages
 */
export function calculateOverlapSegments(
  width: number,
  height: number,
  targetWidth = 480,
  targetHeight = 800
): Array<{ x: number; y: number; w: number; h: number }> {
  const scale = targetHeight / width;
  const segmentHeight = Math.max(1, Math.floor(targetWidth / scale));

  if (segmentHeight >= height) return [{ x: 0, y: 0, w: width, h: height }];

  let numSegments = 3;
  let shift = 0;

  if (numSegments > 1) {
    shift = Math.floor(segmentHeight - (segmentHeight * numSegments - height) / (numSegments - 1));
  }

  // Check if we need more segments (minimum 5% overlap)
  while (shift / segmentHeight > 0.95 && numSegments < 10) {
    numSegments++;
    shift = Math.floor(segmentHeight - (segmentHeight * numSegments - height) / (numSegments - 1));
  }

  const segments = [];
  for (let i = 0; i < numSegments; i++) {
    segments.push({
      x: 0,
      y: shift * i,
      w: width,
      h: i === numSegments - 1 ? height - shift * i : segmentHeight
    });
  }

  return segments;
}

/** Split wide manga into right then left pages before applying the landscape crop. */
export function calculateSpreadSegments(
  width: number,
  height: number,
  splitMode: 'overlap' | 'split' | 'fourway' | 'nosplit',
  targetWidth = 480,
  targetHeight = 800
): Array<{ x: number; y: number; w: number; h: number }> {
  if (width <= height || (splitMode !== 'overlap' && splitMode !== 'split')) return []

  const middle = Math.floor(width / 2)
  const columns = [{ x: middle, w: width - middle }, { x: 0, w: middle }]
  return columns.flatMap(({ x, w }) => {
    if (height === 1) return [{ x, y: 0, w, h: height }]
    const halfHeight = Math.floor(height / 2)
    const segments = splitMode === 'overlap'
      ? calculateOverlapSegments(w, height, targetWidth, targetHeight)
      : [
          { x: 0, y: 0, w, h: halfHeight },
          { x: 0, y: halfHeight, w, h: height - halfHeight }
        ]
    return segments.map(segment => ({ ...segment, x }))
  })
}

/**
 * Find the tight bounds around non-white content in a grayscale image.
 */
export function findContentBounds(
  imageData: ImageData,
  whiteThreshold = 245
): ContentBounds | null {
  const { data, width, height } = imageData
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4
    for (let x = 0; x < width; x++) {
      const pixelOffset = rowOffset + x * 4
      if (data[pixelOffset] >= whiteThreshold) {
        continue
      }

      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }

  if (maxX < 0 || maxY < 0) {
    return null
  }

  const contentWidth = maxX - minX + 1
  const contentHeight = maxY - minY + 1
  const padX = Math.max(4, Math.floor(contentWidth * 0.04))
  const padY = Math.max(4, Math.floor(contentHeight * 0.04))
  const x = Math.max(0, minX - padX)
  const y = Math.max(0, minY - padY)
  const right = Math.min(width, maxX + padX + 1)
  const bottom = Math.min(height, maxY + padY + 1)

  return {
    x,
    y,
    width: Math.max(1, right - x),
    height: Math.max(1, bottom - y)
  }
}

/**
 * Find the bounds of a manga page's artwork for per-page auto-cropping.
 *
 * Rows are grouped into ink bands separated by white gaps. With
 * `stripEdgeText`, low-density bands at the top/bottom edges (running titles,
 * page numbers, footers) are peeled off — but only while a solid panel body
 * remains underneath, so borderless splash pages, title cards and small
 * spot illustrations are never stripped away. Horizontal bounds are then
 * measured inside the kept rows only, which keeps side-placed page numbers
 * out of the result. Returns null for a blank page (caller keeps it whole).
 */
export function findAutoCropBounds(
  image: PixelData,
  options: { stripEdgeText?: boolean; whiteThreshold?: number } = {}
): ContentBounds | null {
  const { width, height } = image
  if (width <= 0 || height <= 0) return null
  const whiteThreshold = options.whiteThreshold ?? 245
  const { data } = image

  const isInk = (offset: number): boolean =>
    0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2] < whiteThreshold

  const rowCount = new Int32Array(height)
  for (let y = 0; y < height; y++) {
    let count = 0
    const rowOffset = y * width * 4
    for (let x = 0; x < width; x++) {
      if (isInk(rowOffset + x * 4)) count++
    }
    rowCount[y] = count
  }

  interface Band { y0: number; y1: number; height: number; maxFrac: number; avgFrac: number }
  const bands: Band[] = []
  const minGap = Math.max(4, Math.round(height * 0.004))
  const minRowInk = Math.max(2, Math.floor(width * 0.0015))
  const pushBand = (y0: number, y1: number) => {
    let sum = 0
    let max = 0
    for (let y = y0; y <= y1; y++) {
      const frac = rowCount[y] / width
      sum += frac
      if (frac > max) max = frac
    }
    const bandHeight = y1 - y0 + 1
    // Ignore dust specks and single-pixel compression artifacts.
    if (bandHeight <= 3 && max < 0.02) return
    bands.push({ y0, y1, height: bandHeight, maxFrac: max, avgFrac: sum / bandHeight })
  }
  let inBand = false
  let bandStart = 0
  let lastInkRow = 0
  let whiteGap = 0
  for (let y = 0; y < height; y++) {
    if (rowCount[y] >= minRowInk) {
      if (!inBand) { inBand = true; bandStart = y }
      lastInkRow = y
      whiteGap = 0
    } else if (inBand) {
      whiteGap++
      if (whiteGap >= minGap) {
        pushBand(bandStart, lastInkRow)
        inBand = false
      }
    }
  }
  if (inBand) pushBand(bandStart, lastInkRow)
  if (bands.length === 0) return null

  // Running titles/page numbers: short bands whose ink never spans the page
  // the way a panel border does. A full-width panel row reaches ~80% ink.
  const isEdgeText = (band: Band): boolean =>
    (band.height <= height * 0.04 && band.maxFrac < 0.08) ||
    (band.height <= height * 0.075 && band.maxFrac < 0.45 && band.avgFrac < 0.28)

  const hasPanelBody = (from: number, to: number): boolean => {
    if (from > to) return false
    if (bands[to].y1 - bands[from].y0 + 1 < height * 0.3) return false
    for (let i = from; i <= to; i++) {
      if (bands[i].maxFrac >= 0.45 || bands[i].height >= height * 0.12) return true
    }
    return false
  }

  let top = 0
  let bottom = bands.length - 1
  if (options.stripEdgeText) {
    while (top < bottom && isEdgeText(bands[top]) && hasPanelBody(top + 1, bottom)) top++
    while (bottom > top && isEdgeText(bands[bottom]) && hasPanelBody(top, bottom - 1)) bottom--
  }

  const keepY0 = bands[top].y0
  const keepY1 = bands[bottom].y1
  const keptHeight = keepY1 - keepY0 + 1

  const colCount = new Int32Array(width)
  for (let y = keepY0; y <= keepY1; y++) {
    const rowOffset = y * width * 4
    for (let x = 0; x < width; x++) {
      if (isInk(rowOffset + x * 4)) colCount[x]++
    }
  }
  const minColInk = Math.max(2, Math.floor(keptHeight * 0.0015))
  let keepX0 = 0
  while (keepX0 < width && colCount[keepX0] < minColInk) keepX0++
  let keepX1 = width - 1
  while (keepX1 > keepX0 && colCount[keepX1] < minColInk) keepX1--
  if (keepX0 >= width) {
    // Extremely sparse kept rows: fall back to any inked column.
    keepX0 = colCount.findIndex(count => count > 0)
    if (keepX0 < 0) return null
    keepX1 = width - 1
    while (colCount[keepX1] === 0) keepX1--
  }

  const pad = Math.max(4, Math.floor(Math.min(width, height) * 0.006))
  const x = Math.max(0, keepX0 - pad)
  const y = Math.max(0, keepY0 - pad)
  const right = Math.min(width, keepX1 + pad + 1)
  const cropBottom = Math.min(height, keepY1 + pad + 1)
  return {
    x,
    y,
    width: Math.max(1, right - x),
    height: Math.max(1, cropBottom - y),
  }
}

/**
 * Split a page into four reading-order quadrants for two-column layouts.
 */
export function calculateFourWaySegments(
  width: number,
  height: number
): Array<{ x: number; y: number; w: number; h: number }> {
  const halfWidth = Math.floor(width / 2)
  const rightWidth = width - halfWidth
  const halfHeight = Math.floor(height / 2)
  const bottomHeight = height - halfHeight

  return [
    { x: 0, y: 0, w: halfWidth, h: halfHeight },
    { x: 0, y: halfHeight, w: halfWidth, h: bottomHeight },
    { x: halfWidth, y: 0, w: rightWidth, h: halfHeight },
    { x: halfWidth, y: halfHeight, w: rightWidth, h: bottomHeight }
  ]
}

export function shouldSplitPage(
  width: number,
  height: number,
  orientation: 'landscape' | 'portrait',
  splitMode: 'overlap' | 'split' | 'fourway' | 'nosplit',
  splitSpreads = false
): boolean {
  return orientation === 'portrait'
    ? splitMode === 'fourway'
    : (width < height && splitMode !== 'nosplit') ||
      (splitSpreads && width > height && (splitMode === 'overlap' || splitMode === 'split'))
}
