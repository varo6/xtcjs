import type { DeviceId } from '../devices'

export type SplitMode = 'overlap' | 'split' | 'fourway' | 'nosplit'
export type PageOverviewMode = 'none' | 'portrait' | 'landscape'
export type ReadingDirection = 'rtl' | 'ltr'

export interface ConversionOptions {
  device: DeviceId
  splitMode: SplitMode
  splitSpreads: boolean
  readingDirection: ReadingDirection
  pageOverview: PageOverviewMode
  dithering: string
  is2bit: boolean
  contrast: number
  horizontalMargin: number
  verticalMargin: number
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
