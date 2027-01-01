import unrarWasm from 'node-unrar-js/esm/js/unrar.wasm?url'
import { extractPdfMetadata } from '../metadata/pdf-outline'
import { acceptsFile } from '../input-kinds'
import { parseComicInfo } from '../metadata/comicinfo'
import { closePdfDocument, loadPdfDocument } from '../pdfjs'
import type { BookMetadata } from '../metadata'
import type { ConversionOptions } from './types'

export type FileType = 'cbz' | 'cbr' | 'pdf' | 'image' | 'video'

export type SourceImage = Blob | HTMLCanvasElement

export interface SourcePage {
  /** 1-based position in the source file, used to remap the table of contents. */
  originalPage: number
  /** Archive entry path, matched against the ComicInfo cover hint. */
  path?: string
  load: () => Promise<SourceImage>
}

export interface Book {
  pages: SourcePage[]
  metadata: BookMetadata
  hasCover: boolean
  forceNoSplit: boolean
  close?: () => void | Promise<void>
}

type SourceOptions = Pick<ConversionOptions, 'videoFps'>

const loadJsZip = () => import('jszip')
const loadUnrar = () => import('node-unrar-js')

/** Fetches the archive readers ahead of the first conversion, without holding up the page's first render. */
export function preloadArchiveReaders(): void {
  loadJsZip().catch(() => {})
  loadUnrar().catch(() => {})
}

export const openBook: Record<FileType, (file: File, options: SourceOptions) => Promise<Book>> = {
  cbz: openCbz,
  cbr: openCbr,
  pdf: openPdf,
  image: openImage,
  video: openVideo,
}

function isIgnored(path: string): boolean {
  return path.toLowerCase().startsWith('__macos')
}

const isPageImage = (path: string) => acceptsFile('image', path)

/** Without native JPEG XL decoding every .jxl page would be left out of the book without a word. */
async function requireJpegXl(images: Array<{ path: string; load: () => Promise<Blob> }>): Promise<void> {
  const page = images.find(({ path }) => path.toLowerCase().endsWith('.jxl'))
  if (!page) return
  const image = new Image()
  image.src = URL.createObjectURL(await page.load())
  try {
    await image.decode()
  } catch {
    throw new Error(`This browser cannot decode JPEG XL pages (${page.path}). Use Chrome 155, Firefox 158, Safari 17 or later.`)
  } finally {
    URL.revokeObjectURL(image.src)
  }
}

function isComicInfo(path: string): boolean {
  const lower = path.toLowerCase()
  return lower === 'comicinfo.xml' || lower.endsWith('/comicinfo.xml')
}

async function archiveBook(
  format: string,
  images: Array<{ path: string; load: () => Promise<Blob> }>,
  comicInfoXml: string | null
): Promise<Book> {
  if (images.length === 0) {
    throw new Error(`No images found in ${format}`)
  }
  await requireJpegXl(images)

  const metadata = comicInfoXml ? parseMetadataOrNone(() => parseComicInfo(comicInfoXml)) : NO_METADATA()

  const pages = [...images]
    .sort((a, b) => a.path.localeCompare(b.path))
    .map((image, index) => ({ ...image, originalPage: index + 1 }))
  return { pages, metadata, hasCover: true, forceNoSplit: false }
}

const NO_METADATA = (): BookMetadata => ({ toc: [] })

function parseMetadataOrNone(parse: () => BookMetadata): BookMetadata {
  try {
    return parse()
  } catch {
    return NO_METADATA()
  }
}

async function openCbz(file: File): Promise<Book> {
  const { default: JSZip } = await loadJsZip()
  const zip = await JSZip.loadAsync(file)
  const entries = zip.filter((path, entry) => !entry.dir && !isIgnored(path))
  const images = entries
    .filter((entry) => isPageImage(entry.name))
    .map((entry) => ({ path: entry.name, load: () => entry.async('blob') }))
  const comicInfo = entries.filter((entry) => isComicInfo(entry.name)).pop()
  const comicInfoXml = comicInfo ? await comicInfo.async('string').catch(() => null) : null
  return archiveBook('CBZ', images, comicInfoXml)
}

let unrarWasmBinary: ArrayBuffer | null = null

async function loadUnrarWasm(): Promise<ArrayBuffer> {
  unrarWasmBinary ??= await (await fetch(unrarWasm)).arrayBuffer()
  return unrarWasmBinary
}

async function openCbr(file: File): Promise<Book> {
  const [{ createExtractorFromData }, wasmBinary, data] = await Promise.all([loadUnrar(), loadUnrarWasm(), file.arrayBuffer()])
  const extractor = await createExtractorFromData({ data, wasmBinary })
  const images: Array<{ path: string; load: () => Promise<Blob> }> = []
  let comicInfoXml: string | null = null

  for (const { fileHeader, extraction } of extractor.extract().files) {
    const path = fileHeader.name
    if (fileHeader.flags.directory || !extraction || isIgnored(path)) continue
    if (isPageImage(path)) {
      images.push({ path, load: async () => new Blob([new Uint8Array(extraction)]) })
    }
    if (isComicInfo(path)) {
      comicInfoXml = new TextDecoder('utf-8').decode(extraction)
    }
  }

  return archiveBook('CBR', images, comicInfoXml)
}

async function openPdf(file: File): Promise<Book> {
  const pdf = await loadPdfDocument(file)

  const metadata = await extractPdfMetadata(pdf).catch(NO_METADATA)

  const render = async (pageNumber: number) => {
    const page = await pdf.getPage(pageNumber)
    const viewport = page.getViewport({ scale: 2.0 })
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    await page.render({ canvas, viewport, background: 'rgb(255,255,255)' }).promise
    page.cleanup() // pdf.js otherwise keeps every page's decoded images until the document is destroyed
    return canvas
  }

  const pages = Array.from({ length: pdf.numPages }, (_, i) => ({ originalPage: i + 1, load: () => render(i + 1) }))
  return { pages, metadata, hasCover: true, forceNoSplit: false, close: () => closePdfDocument(pdf) }
}

async function openImage(file: File): Promise<Book> {
  const load = async () => file
  await requireJpegXl([{ path: file.name, load }])
  return {
    pages: [{ originalPage: 1, load }],
    metadata: NO_METADATA(),
    hasCover: false,
    forceNoSplit: true,
  }
}

async function openVideo(file: File, { videoFps }: SourceOptions): Promise<Book> {
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.preload = 'auto'
  video.muted = true
  video.playsInline = true
  video.src = url
  const close = () => {
    URL.revokeObjectURL(url)
    video.removeAttribute('src')
    video.load()
  }

  let duration: number
  try {
    duration = await loadVideoDuration(video)
  } catch (err) {
    close()
    throw err
  }

  const fps = Math.max(0.1, Math.min(10, Number.isFinite(videoFps) ? videoFps : 1))
  const frameCount = duration > 0 ? Math.max(1, Math.floor(duration * fps)) : 1

  const captureFrame = async (time: number) => {
    await seekVideo(video, time)
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d')!.drawImage(video, 0, 0, canvas.width, canvas.height)
    return canvas
  }

  // One <video> element seeks to one time at a time, so frames load in order.
  let previousFrame: Promise<unknown> = Promise.resolve()
  const pages = Array.from({ length: frameCount }, (_, i) => ({
    originalPage: i + 1,
    load: () => {
      const time = duration > 0 ? Math.min(Math.max(0, duration - 0.001), i / fps) : 0
      const frame = previousFrame.then(() => captureFrame(time))
      previousFrame = frame.catch(() => {})
      return frame
    },
  }))

  return { pages, metadata: NO_METADATA(), hasCover: false, forceNoSplit: true, close }
}

async function loadVideoDuration(video: HTMLVideoElement): Promise<number> {
  if (video.readyState < 1) {
    await waitForEvent(video, 'loadedmetadata', 'Failed to load video metadata')
  }
  if (!Number.isFinite(video.videoWidth) || !Number.isFinite(video.videoHeight) ||
      video.videoWidth <= 0 || video.videoHeight <= 0) {
    throw new Error('Invalid video dimensions')
  }
  return Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0
}

async function seekVideo(video: HTMLVideoElement, time: number): Promise<void> {
  const seeked = waitForEvent(video, 'seeked', 'Failed to seek video')
  video.currentTime = Math.max(0, time)
  await seeked
}

function waitForEvent(video: HTMLVideoElement, type: 'loadedmetadata' | 'seeked', errorMessage: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const onEvent = () => {
      cleanup()
      resolve()
    }
    const onError = () => {
      cleanup()
      reject(new Error(errorMessage))
    }
    const cleanup = () => {
      video.removeEventListener(type, onEvent)
      video.removeEventListener('error', onError)
    }
    video.addEventListener(type, onEvent)
    video.addEventListener('error', onError)
  })
}
