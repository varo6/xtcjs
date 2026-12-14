import { useCallback, useEffect, useRef, useState } from 'react'
import type { ConversionOptions } from '../lib/conversion/types'
import { moveCoverToFront, resolvePageOptions } from '../lib/converter'
import { previewPage, type DecodedPage, type PagePreview } from '../lib/conversion/render-page'
import { openBook, type Book, type FileType, type SourceImage } from '../lib/conversion/sources'

interface LivePreviewProps {
  files: File[]
  fileType: 'cbz' | 'pdf' | 'image' | 'video'
  options: ConversionOptions
  paused?: boolean
}

interface PreviewState {
  file: File
  preview: PagePreview
  sourceLabel: string
  originalUrl: string | null
}

interface BookCache {
  file: File
  type: FileType
  videoFps: number
  promise: Promise<Book>
}

const PREVIEW_DEBOUNCE_MS = 250

function actualFileType(file: File, fileType: LivePreviewProps['fileType']): FileType {
  return file.name.toLowerCase().endsWith('.cbr') ? 'cbr' : fileType
}

async function decodeSourceImage(image: SourceImage): Promise<DecodedPage> {
  if (!(image instanceof Blob)) {
    return image
  }
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(image)
    } catch {
      // Fall through to the <img> decoder.
    }
  }
  return await new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(image)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to decode page image'))
    }
    img.src = url
  })
}

function baseName(path: string): string {
  return path.split(/[\\/]/).pop() ?? path
}

export function LivePreview({ files, fileType, options, paused = false }: LivePreviewProps) {
  const [fileIndex, setFileIndex] = useState(0)
  const [pageIndex, setPageIndex] = useState(0)
  const [pageCount, setPageCount] = useState(0)
  const [showCrop, setShowCrop] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<PreviewState | null>(null)

  const displayCanvasRef = useRef<HTMLCanvasElement>(null)
  const bookCacheRef = useRef<BookCache | null>(null)
  const originalUrlRef = useRef<string | null>(null)

  const currentFile = files[Math.min(fileIndex, files.length - 1)]

  // Reopening the archive on every settings tweak is wasteful; the book only
  // depends on the file (and videoFps), everything else is per-page options.
  const loadBook = useCallback((file: File, type: FileType, videoFps: number): Promise<Book> => {
    const cached = bookCacheRef.current
    if (cached && cached.file === file && cached.type === type && cached.videoFps === videoFps) {
      return cached.promise
    }
    if (cached) {
      void cached.promise.then((book) => book.close?.()).catch(() => {})
    }
    const promise = openBook[type](file, { videoFps })
    bookCacheRef.current = { file, type, videoFps, promise }
    return promise
  }, [])

  useEffect(() => {
    if (fileIndex > 0 && fileIndex >= files.length) {
      setFileIndex(0)
      setPageIndex(0)
    }
  }, [fileIndex, files.length])

  useEffect(() => {
    return () => {
      const cache = bookCacheRef.current
      if (cache) {
        void cache.promise.then((book) => book.close?.()).catch(() => {})
      }
      if (originalUrlRef.current) {
        URL.revokeObjectURL(originalUrlRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (paused || !currentFile) {
      return
    }
    let cancelled = false
    const timer = setTimeout(() => {
      void (async () => {
        setLoading(true)
        setError(null)
        try {
          const book = await loadBook(currentFile, actualFileType(currentFile, fileType), options.videoFps)
          if (cancelled) return
          setPageCount(book.pages.length)

          const index = Math.min(pageIndex, book.pages.length - 1)
          if (index !== pageIndex) {
            setPageIndex(index)
            return
          }

          const coverFirst = book.hasCover && options.firstPageIsCover !== false
          const ordered = coverFirst ? moveCoverToFront(book.pages, book.metadata) : book.pages
          const sourcePage = ordered[index]
          const image = await sourcePage.load()
          const decoded = await decodeSourceImage(image)
          let preview: PagePreview
          try {
            preview = previewPage(
              decoded,
              index + 1,
              resolvePageOptions(options, book.forceNoSplit, coverFirst && index === 0),
            )
          } finally {
            if (decoded instanceof ImageBitmap) {
              decoded.close()
            }
          }
          if (cancelled) return

          const originalUrl = image instanceof Blob
            ? URL.createObjectURL(image)
            : (image as HTMLCanvasElement).toDataURL('image/png')
          if (originalUrlRef.current) {
            URL.revokeObjectURL(originalUrlRef.current)
          }
          originalUrlRef.current = image instanceof Blob ? originalUrl : null

          setResult({
            file: currentFile,
            preview,
            sourceLabel: sourcePage.path ? baseName(sourcePage.path) : currentFile.name,
            originalUrl,
          })
        } catch (err) {
          if (!cancelled) {
            console.error('Live preview failed:', err)
            setError(err instanceof Error ? err.message : 'Failed to render preview page')
          }
        } finally {
          if (!cancelled) {
            setLoading(false)
          }
        }
      })()
    }, PREVIEW_DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [currentFile, fileType, loadBook, options, pageIndex, paused])

  const visibleResult = result && result.file === currentFile ? result : null

  useEffect(() => {
    const display = displayCanvasRef.current
    const canvas = visibleResult?.preview.canvas
    if (!display || !canvas || showCrop) {
      return
    }
    if (display.width !== canvas.width || display.height !== canvas.height) {
      display.width = canvas.width
      display.height = canvas.height
    }
    display.getContext('2d')?.drawImage(canvas, 0, 0)
  }, [showCrop, visibleResult])

  if (files.length === 0 || !currentFile) {
    return null
  }

  const preview = visibleResult?.preview
  const crop = preview?.cropRect
  const pct = (value: number, total: number) => `${(value / total) * 100}%`
  const maxPage = Math.max(0, pageCount - 1)

  return (
    <section className="live-preview" aria-label="Live preview">
      <div className="section-header">
        <h2>Live Preview</h2>
        <span className="live-preview-status" aria-live="polite">
          {loading ? 'Rendering…' : ''}
        </span>
      </div>

      <div className="live-preview-controls">
        {files.length > 1 && (
          <select
            aria-label="Preview file"
            className="live-preview-file-select"
            value={fileIndex}
            onChange={(event) => {
              setFileIndex(Number(event.target.value))
              setPageIndex(0)
            }}
          >
            {files.map((file, index) => (
              <option key={`${file.name}-${index}`} value={index}>
                {file.name}
              </option>
            ))}
          </select>
        )}

        <div className="live-preview-page-nav">
          <button
            type="button"
            className="live-preview-nav-btn"
            disabled={pageIndex <= 0}
            onClick={() => setPageIndex((index) => Math.max(0, index - 1))}
          >
            Previous page
          </button>
          <label className="live-preview-page-label">
            Page
            <input
              type="number"
              aria-label="Preview page number"
              className="live-preview-page-input"
              min={1}
              max={Math.max(1, pageCount)}
              value={pageIndex + 1}
              onChange={(event) => {
                const page = parseInt(event.target.value, 10)
                if (Number.isFinite(page)) {
                  setPageIndex(Math.min(Math.max(0, page - 1), maxPage))
                }
              }}
            />
            / {pageCount || '…'}
          </label>
          <button
            type="button"
            className="live-preview-nav-btn"
            disabled={pageCount === 0 || pageIndex >= maxPage}
            onClick={() => setPageIndex((index) => Math.min(maxPage, index + 1))}
          >
            Next page
          </button>
        </div>

        <label className="checkbox-label live-preview-crop-toggle">
          <input
            type="checkbox"
            checked={showCrop}
            onChange={(event) => setShowCrop(event.target.checked)}
          />
          <span>Show crop area on original</span>
        </label>
      </div>

      {error && (
        <p className="live-preview-error" role="alert">
          Preview failed: {error}
        </p>
      )}

      {visibleResult && preview && crop && showCrop && visibleResult.originalUrl ? (
        <div className="live-preview-original">
          <img src={visibleResult.originalUrl} alt="Original page" />
          <div
            className="live-preview-shade"
            style={{ left: 0, right: 0, top: 0, height: pct(crop.y, preview.sourceHeight) }}
          />
          <div
            className="live-preview-shade"
            style={{
              left: 0,
              right: 0,
              top: pct(crop.y + crop.height, preview.sourceHeight),
              bottom: 0,
            }}
          />
          <div
            className="live-preview-shade"
            style={{
              left: 0,
              width: pct(crop.x, preview.sourceWidth),
              top: pct(crop.y, preview.sourceHeight),
              height: pct(crop.height, preview.sourceHeight),
            }}
          />
          <div
            className="live-preview-shade"
            style={{
              left: pct(crop.x + crop.width, preview.sourceWidth),
              right: 0,
              top: pct(crop.y, preview.sourceHeight),
              height: pct(crop.height, preview.sourceHeight),
            }}
          />
          <div
            className="live-preview-cropbox"
            style={{
              left: pct(crop.x, preview.sourceWidth),
              top: pct(crop.y, preview.sourceHeight),
              width: pct(crop.width, preview.sourceWidth),
              height: pct(crop.height, preview.sourceHeight),
            }}
          />
        </div>
      ) : visibleResult ? (
        <div className="live-preview-frame">
          <canvas ref={displayCanvasRef} className="live-preview-canvas" aria-label="Converted page preview" />
        </div>
      ) : (
        !error && <p className="help-text">Rendering the selected page as it will appear on the device…</p>
      )}

      {visibleResult && preview && crop && (
        <p className="live-preview-meta">
          {visibleResult.sourceLabel} — source {preview.sourceWidth}×{preview.sourceHeight}, keeping{' '}
          {crop.width}×{crop.height} ({Math.round((crop.width / preview.sourceWidth) * 100)}% ×{' '}
          {Math.round((crop.height / preview.sourceHeight) * 100)}%)
          {preview.wideSpread && preview.rotated
            ? ' • wide spread shown sideways — turn the reader to read it'
            : ''}
          {preview.outputCount > 1
            ? ` • splits into ${preview.outputCount} output pages (showing the first)`
            : ''}
        </p>
      )}
    </section>
  )
}
