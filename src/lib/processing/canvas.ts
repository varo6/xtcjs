import { DEVICES } from '../devices'

export const TARGET_WIDTH = DEVICES.X4.width
export const TARGET_HEIGHT = DEVICES.X4.height

export type PageCanvas = OffscreenCanvas | HTMLCanvasElement

export function createCanvas(width: number, height: number): PageCanvas {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height)
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

export function context2d(canvas: PageCanvas): CanvasRenderingContext2D {
  return canvas.getContext('2d', { alpha: false }) as CanvasRenderingContext2D
}

export function encodeJpeg(canvas: PageCanvas, quality: number): Promise<Blob> {
  if ('convertToBlob' in canvas) {
    return canvas.convertToBlob({ type: 'image/jpeg', quality })
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Failed to encode canvas preview')), 'image/jpeg', quality)
  })
}

/** Copies a region turned 90 degrees clockwise or counterclockwise. Integer matrices keep it an exact pixel copy. */
export function extractAndRotate(source: PageCanvas, x: number, y: number, w: number, h: number, degrees: 90 | -90): PageCanvas {
  const rotated = createCanvas(h, w)
  const ctx = context2d(rotated)
  ctx.imageSmoothingEnabled = false
  if (degrees === 90) ctx.setTransform(0, 1, -1, 0, h, 0)
  else ctx.setTransform(0, -1, 1, 0, 0, w)
  ctx.drawImage(source, x, y, w, h, 0, 0, w, h)
  return rotated
}

export function rotateCanvas(canvas: PageCanvas, degrees: 90 | -90): PageCanvas {
  return extractAndRotate(canvas, 0, 0, canvas.width, canvas.height, degrees)
}

export function extractRegion(source: PageCanvas, x: number, y: number, w: number, h: number): PageCanvas {
  const region = createCanvas(w, h)
  context2d(region).drawImage(source, x, y, w, h, 0, 0, w, h)
  return region
}

export function resizeWithPadding(canvas: PageCanvas, padColor: number, targetWidth: number, targetHeight: number): PageCanvas {
  const result = createCanvas(targetWidth, targetHeight)
  const ctx = context2d(result)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = `rgb(${padColor}, ${padColor}, ${padColor})`
  ctx.fillRect(0, 0, targetWidth, targetHeight)

  const scale = Math.min(targetWidth / canvas.width, targetHeight / canvas.height)
  const newWidth = Math.floor(canvas.width * scale)
  const newHeight = Math.floor(canvas.height * scale)
  const x = Math.floor((targetWidth - newWidth) / 2)
  const y = Math.floor((targetHeight - newHeight) / 2)
  ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, x, y, newWidth, newHeight)
  return result
}
