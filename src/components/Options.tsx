import { useState } from 'react'
import type { ConversionOptions } from '../lib/converter'
import { InfoNote } from './InfoNote'
import { DEVICE_IDS, DEVICES, type DeviceId } from '../lib/devices'

interface OptionsProps {
  options: ConversionOptions
  onChange: (options: ConversionOptions) => void
  fileType?: 'cbz' | 'pdf' | 'image' | 'video'
}

const DEVICE_NOTICE_ID = 'device-notice'
const SPREAD_NOTICE_ID = 'spread-splitting-note'

export function normalizeSplitModeForOrientation(
  orientation: ConversionOptions['orientation'],
  splitMode: ConversionOptions['splitMode']
): ConversionOptions['splitMode'] {
  return orientation === 'portrait' ? 'nosplit' : splitMode === 'fourway' ? 'overlap' : splitMode
}

export function Options({ options, onChange, fileType = 'cbz' }: OptionsProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const selectedDevice = DEVICES[options.device]
  const isImageMode = fileType === 'image'
  const isVideoMode = fileType === 'video'
  const supportsSplit = !isImageMode && !isVideoMode &&
    (options.orientation === 'landscape' || fileType === 'pdf')
  const supportsCoverPortrait = !isImageMode && !isVideoMode && options.orientation === 'landscape'
  const showPageOverview = options.orientation === 'landscape' && supportsSplit &&
    options.splitMode !== 'nosplit' &&
    (fileType === 'cbz' || fileType === 'pdf')

  return (
    <div className="options-stack">
      <aside className="device-panel">
        <div className="section-header">
          <h2>Target Device</h2>
        </div>

        <div className="device-control">
          <select
            id="targetDevice"
            className="device-select"
            value={options.device}
            onChange={(event) => onChange({
              ...options,
              device: event.target.value as DeviceId
            })}
            aria-label="Target device"
            aria-describedby={selectedDevice.notice ? DEVICE_NOTICE_ID : undefined}
            title={`${selectedDevice.name} (${selectedDevice.width} x ${selectedDevice.height})`}
          >
            {DEVICE_IDS.map(id => (
              <option key={id} value={id}>
                {`[${DEVICES[id].label}]  ${DEVICES[id].width} × ${DEVICES[id].height}`}
              </option>
            ))}
          </select>
          <div className="device-notice-slot" aria-live="polite">
            {selectedDevice.notice && (
              <InfoNote id={DEVICE_NOTICE_ID}>{selectedDevice.notice}</InfoNote>
            )}
          </div>
        </div>
      </aside>

      <aside className="options-panel">
        <div className="section-header">
          <h2>Basic Settings</h2>
        </div>

        <div className="option">
          <label htmlFor="orientation">Orientation</label>
          <select
            id="orientation"
            value={options.orientation}
            onChange={(e) => {
              const orientation = e.target.value as 'landscape' | 'portrait'
              onChange({
                ...options,
                orientation,
                splitMode: normalizeSplitModeForOrientation(orientation, options.splitMode)
              })
            }}
          >
            <option value="landscape">Landscape</option>
            <option value="portrait">Portrait</option>
          </select>
        </div>

        {options.orientation === 'landscape' && (
          <div className="option option-checkbox">
            <label htmlFor="landscapeFlipClockwise" className="checkbox-label">
              <input
                type="checkbox"
                id="landscapeFlipClockwise"
                checked={options.landscapeFlipClockwise}
                onChange={(e) => onChange({ ...options, landscapeFlipClockwise: e.target.checked })}
              />
              <span>Flip landscape clockwise</span>
            </label>
          </div>
        )}

        {supportsCoverPortrait && (
          <div className="option option-checkbox">
            <label htmlFor="coverPortrait" className="checkbox-label">
              <input
                type="checkbox"
                id="coverPortrait"
                checked={options.coverPortrait}
                disabled={fileType === 'cbz' && options.firstPageIsCover === false}
                onChange={(e) => onChange({ ...options, coverPortrait: e.target.checked })}
              />
              <span>Keep cover portrait</span>
            </label>
          </div>
        )}

        {(isImageMode || isVideoMode) && (
          <div className="option">
            <label htmlFor="imageMode">Image Scaling</label>
            <select
              id="imageMode"
              value={options.imageMode}
              onChange={(e) => onChange({ ...options, imageMode: e.target.value as ConversionOptions['imageMode'] })}
            >
              <option value="cover">Cover (Fill + Crop)</option>
              <option value="letterbox">Letterbox (Fit + Pad)</option>
              <option value="fill">Fill (Stretch)</option>
              <option value="crop">Center Crop</option>
            </select>
          </div>
        )}

        <div className="option option-checkbox">
          <label htmlFor="is2bit" className="checkbox-label">
            <input
              type="checkbox"
              id="is2bit"
              checked={options.is2bit}
              onChange={(e) => onChange({ ...options, is2bit: e.target.checked })}
            />
            <span>2-bit grayscale (XTCH, experimental)</span>
          </label>
        </div>

        {isVideoMode && (
          <div className="option">
            <label htmlFor="videoFps">Video FPS</label>
            <div className="input-with-unit">
              <input
                type="number"
                id="videoFps"
                min="0.1"
                max="10"
                step="0.1"
                value={options.videoFps}
                onChange={(e) => onChange({ ...options, videoFps: parseFloat(e.target.value) || 1 })}
              />
              <span className="unit">FPS</span>
            </div>
          </div>
        )}

        {supportsSplit && (
          <div className="option">
            <label htmlFor="splitMode">Page Split</label>
            <select
              id="splitMode"
              value={options.splitMode}
              onChange={(e) => onChange({ ...options, splitMode: e.target.value as ConversionOptions['splitMode'] })}
            >
              {options.orientation === 'landscape' && <option value="overlap">Overlapping thirds</option>}
              {options.orientation === 'landscape' && <option value="split">Split in half</option>}
              {fileType === 'pdf' && options.orientation === 'portrait' && (
                <option value="fourway">Two-column paper (4 pages)</option>
              )}
              <option value="nosplit">No split</option>
            </select>
          </div>
        )}

        {fileType === 'cbz' && options.orientation === 'landscape' && options.splitMode !== 'nosplit' && (
          <div className="option option-checkbox">
            <label htmlFor="splitSpreads" className="checkbox-label">
              <input
                type="checkbox"
                id="splitSpreads"
                checked={options.splitSpreads}
                aria-describedby={options.splitSpreads ? SPREAD_NOTICE_ID : undefined}
                onChange={(e) => onChange({ ...options, splitSpreads: e.target.checked })}
              />
              <span>Split wide pages (right to left)</span>
            </label>
            <div className="spread-notice-slot" aria-live="polite">
              {options.splitSpreads && (
                <InfoNote id={SPREAD_NOTICE_ID}>
                  Wide spreads become more pages, making text and panel details larger and easier to read.
                </InfoNote>
              )}
            </div>
          </div>
        )}

        {showPageOverview && (
          <div className="option">
            <label htmlFor="pageOverview">Page Overview</label>
            <select
              id="pageOverview"
              value={options.pageOverview}
              onChange={(e) => onChange({ ...options, pageOverview: e.target.value as ConversionOptions['pageOverview'] })}
            >
              <option value="none">None</option>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </div>
        )}

        {!isImageMode && !isVideoMode && (
          <div className="option option-checkbox">
            <label htmlFor="autoCrop" className="checkbox-label">
              <input
                type="checkbox"
                id="autoCrop"
                checked={options.autoCrop}
                aria-describedby={options.autoCrop ? 'auto-crop-note' : undefined}
                onChange={(e) => onChange({ ...options, autoCrop: e.target.checked })}
              />
              <span>Auto-crop margins (per page)</span>
            </label>
            {options.autoCrop && (
              <InfoNote id="auto-crop-note">
                Detects each page&apos;s panels and trims the blank margins around them, so the art fills more of the screen.
              </InfoNote>
            )}
          </div>
        )}

        {!isImageMode && !isVideoMode && (
          <div className="option option-checkbox">
            <label htmlFor="stripEdgeText" className="checkbox-label">
              <input
                type="checkbox"
                id="stripEdgeText"
                checked={options.stripEdgeText}
                disabled={!options.autoCrop}
                onChange={(e) => onChange({ ...options, stripEdgeText: e.target.checked })}
              />
              <span>Also cut edge titles &amp; page numbers</span>
            </label>
          </div>
        )}

        {!isImageMode && !isVideoMode && options.orientation === 'portrait' && (
          <div className="option option-checkbox">
            <label htmlFor="rotateWideSpreads" className="checkbox-label">
              <input
                type="checkbox"
                id="rotateWideSpreads"
                checked={options.rotateWideSpreads}
                aria-describedby={options.rotateWideSpreads ? 'rotate-spreads-note' : undefined}
                onChange={(e) => onChange({ ...options, rotateWideSpreads: e.target.checked })}
              />
              <span>Show wide spreads sideways</span>
            </label>
            {options.rotateWideSpreads && (
              <InfoNote id="rotate-spreads-note">
                Double-page art is rotated 90° to fill the screen; turn the reader sideways to read it.
              </InfoNote>
            )}
          </div>
        )}

        <div className="option">
          <label htmlFor="dithering">Dithering</label>
          <select
            id="dithering"
            value={options.dithering}
            onChange={(e) => onChange({ ...options, dithering: e.target.value })}
          >
            <option value="floyd">Floyd-Steinberg</option>
            <option value="atkinson">Atkinson</option>
            <option value="sierra-lite">Sierra Lite</option>
            <option value="ordered">Ordered</option>
            <option value="none">None</option>
          </select>
        </div>

        <div className="options-actions">
          <button
            type="button"
            className="btn-advanced"
            onClick={() => setShowAdvanced(prev => !prev)}
            aria-expanded={showAdvanced}
          >
            {showAdvanced ? 'Hide Advanced Settings' : 'Advanced Settings'}
          </button>
        </div>

        {showAdvanced && (
          <div className="advanced-group">
            <div className="section-header">
              <h2>Advanced</h2>
            </div>

            {fileType === 'cbz' && (
              <div className="option option-checkbox">
                <label htmlFor="firstPageIsCover" className="checkbox-label">
                  <input
                    type="checkbox"
                    id="firstPageIsCover"
                    checked={options.firstPageIsCover !== false}
                    aria-describedby="first-page-cover-note"
                    onChange={(e) => onChange({ ...options, firstPageIsCover: e.target.checked })}
                  />
                  <span>Treat first page as cover</span>
                </label>
                <InfoNote id="first-page-cover-note">
                  Turn off for chapters without a cover. The first page will use your normal orientation and page split.
                </InfoNote>
              </div>
            )}

            <div className="option">
              <label htmlFor="contrast">Contrast</label>
              <select
                id="contrast"
                value={options.contrast}
                onChange={(e) => onChange({ ...options, contrast: parseInt(e.target.value, 10) })}
              >
                <option value="0">None</option>
                <option value="2">Light</option>
                <option value="4">Medium</option>
                <option value="6">Strong</option>
                <option value="8">Maximum</option>
              </select>
            </div>

            {!isImageMode && !isVideoMode && (
              <div className="option">
                <label htmlFor="horizontalMargin">Horizontal margin crop</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    id="horizontalMargin"
                    min="0"
                    max="20"
                    step="0.5"
                    value={options.horizontalMargin}
                    onChange={(e) => onChange({ ...options, horizontalMargin: parseFloat(e.target.value) || 0 })}
                  />
                  <span className="unit">%</span>
                </div>
              </div>
            )}

            {!isImageMode && !isVideoMode && (
              <div className="option">
                <label htmlFor="verticalMargin">Vertical margin crop</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    id="verticalMargin"
                    min="0"
                    max="20"
                    step="0.5"
                    value={options.verticalMargin}
                    onChange={(e) => onChange({ ...options, verticalMargin: parseFloat(e.target.value) || 0 })}
                  />
                  <span className="unit">%</span>
                </div>
              </div>
            )}

            <div className="option option-checkbox">
              <label htmlFor="showProgressPreview" className="checkbox-label">
                <input
                  type="checkbox"
                  id="showProgressPreview"
                  checked={options.showProgressPreview}
                  onChange={(e) => onChange({ ...options, showProgressPreview: e.target.checked })}
                />
                <span>Show live progress preview</span>
              </label>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
