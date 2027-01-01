import { formatSize } from '../utils/format'
import { isMemoryResult, type StoredResult } from '../hooks/useStoredResults'
import { LinkedText } from './LinkedText'

interface ResultsProps {
  results: StoredResult[]
  onDownload: (result: StoredResult) => void | Promise<void>
  onPreview: (result: StoredResult) => void | Promise<void>
  onDownloadAll?: () => void | Promise<void>
  downloadAllCount?: number
  isDownloadAllLoading?: boolean
  onClear?: () => void | Promise<void>
  onRemove: (result: StoredResult) => void | Promise<void>
}

export function Results({
  results,
  onDownload,
  onPreview,
  onDownloadAll,
  downloadAllCount = 0,
  isDownloadAllLoading = false,
  onClear,
  onRemove,
}: ResultsProps) {
  if (results.length === 0) {
    return null
  }

  return (
    <section className="results-section">
      <div className="section-header">
        <h2>Complete</h2>
        {(onDownloadAll || onClear) && (
          <div className="results-header-actions">
            {onDownloadAll && downloadAllCount > 0 && (
              <button
                type="button"
                className={`btn-download-results-zip${isDownloadAllLoading ? ' loading' : ''}`}
                onClick={onDownloadAll}
                disabled={isDownloadAllLoading}
                aria-busy={isDownloadAllLoading}
              >
                <span>
                  {isDownloadAllLoading
                    ? 'Creating ZIP...'
                    : `Download All (${downloadAllCount})`}
                </span>
                {isDownloadAllLoading && (
                  <span className="btn-download-results-zip-spinner" aria-hidden="true" />
                )}
              </button>
            )}
            {onClear && (
              <button type="button" className="btn-clear-results" onClick={onClear}>
                Clear Results
              </button>
            )}
          </div>
        )}
      </div>
      <div className="results-grid">
        {results.map((result) => (
          <div
            key={result.id}
            className={`result-item${result.error ? ' error' : ''}`}
          >
            <div>
              <span className="name">{result.name}</span>
              {result.error ? (
                <div className="info">Error: <LinkedText text={result.error} /></div>
              ) : (
                <div className="info">
                  {result.pageCount} pages &middot; {formatSize(result.size || 0)}
                </div>
              )}
              {!result.error && isMemoryResult(result) && (
                <div className="info">Not saved in this browser. Download it before you leave this page.</div>
              )}
            </div>
            <div className="result-actions">
              {!result.error && (
                <>
                  <button
                    type="button"
                    className="btn-preview"
                    onClick={() => onPreview(result)}
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    className="btn-download"
                    onClick={() => onDownload(result)}
                  >
                    Download
                  </button>
                </>
              )}
              <button
                type="button"
                className="btn-remove-result"
                onClick={() => onRemove(result)}
                aria-label={`Remove ${result.name}`}
              >
                &times;
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
