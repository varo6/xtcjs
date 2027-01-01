// Image processing functions for manga optimization

interface ContentBounds {
  x: number
  y: number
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
  while (shift / segmentHeight > 0.95 && numSegments < Math.max(10, height)) {
    numSegments++;
    shift = Math.floor(segmentHeight - (segmentHeight * numSegments - height) / (numSegments - 1));
  }

  // Rounding the step down leaves the last segment up to numSegments - 2 rows taller. That is
  // invisible up to ten segments, and keeping it there keeps their output; a strip needs the exact step.
  const step = numSegments > 10 ? (height - segmentHeight) / (numSegments - 1) : shift;
  const segments = [];
  for (let i = 0; i < numSegments; i++) {
    const y = Math.round(step * i);
    segments.push({
      x: 0,
      y,
      w: width,
      h: i === numSegments - 1 ? height - y : segmentHeight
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
