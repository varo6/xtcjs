import type { DeviceId } from '../devices'

export type SplitMode = 'overlap' | 'split' | 'fourway' | 'nosplit'
export type PageOverviewMode = 'none' | 'portrait' | 'landscape'

export interface ConversionOptions {
  device: DeviceId
  splitMode: SplitMode
  splitSpreads: boolean
  pageOverview: PageOverviewMode
  dithering: string
  is2bit: boolean
  contrast: number
  horizontalMargin: number
  verticalMargin: number
  /** Trim each page to its detected content bounds instead of (or after) fixed margins. */
  autoCrop: boolean
  /** With autoCrop, also peel isolated low-density edge bands (running titles, page numbers). */
  stripEdgeText: boolean
  /** In portrait mode, rotate wide pages 90° so they fill the screen sideways. */
  rotateWideSpreads: boolean
  orientation: 'landscape' | 'portrait'
  firstPageIsCover: boolean
  coverPortrait: boolean
  landscapeFlipClockwise: boolean
  showProgressPreview: boolean
  imageMode: 'cover' | 'letterbox' | 'fill' | 'crop'
  videoFps: number
}

export interface ConversionResult {
  name: string
  data?: ArrayBuffer
  size?: number
  pageCount?: number
  pageImages?: string[]
  previewMode?: 'sparse' | 'full'
  error?: string
}
