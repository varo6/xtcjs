import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/about')({
  component: AboutPage,
})

function AboutPage() {
  return (
    <div className="about-page">
      <section className="content-section">
        <h1>About XTC.js</h1>
        <p>
          XTC.js is a free, browser-based converter that transforms your CBZ comic archives and PDF documents
          into XTC format for <strong>your reader</strong>.
          It runs entirely in your browser. Your files never leave your device.
        </p>
      </section>

      <section className="content-section">
        <h2>Supported readers</h2>
        <p>
          Choose XTEink X4 or X4 Pro, XTEink X3, or reTerminal Sticky in the device selector.
          Sticky requires CrossPoint Reader firmware. The generated XTC files are not compatible
          with the original Seeed firmware.
        </p>
      </section>

      <section className="content-section">
        <h2>Features</h2>
        <ul className="feature-list">
          <li><strong>Private files:</strong> Your files are converted in your browser and are never uploaded.</li>
          <li><strong>Multiple formats:</strong> Convert CBZ (manga/comics) and PDF documents to XTC.</li>
          <li><strong>Dithering options:</strong> Choose from Floyd-Steinberg, Atkinson, Sierra-Lite, Ordered, or no dithering for optimal e-ink display.</li>
          <li><strong>Contrast adjustment:</strong> Fine-tune contrast levels for better readability on e-ink screens.</li>
          <li><strong>Smart splitting:</strong> Automatically splits landscape pages for portrait e-reader displays.</li>
          <li><strong>Instant preview:</strong> See how your pages will look before downloading.</li>
          <li><strong>Batch processing:</strong> Convert multiple files at once.</li>
        </ul>
      </section>

      <section className="content-section">
        <h2>How It Works</h2>
        <ol className="steps-list">
          <li><strong>Select files:</strong> Drag and drop your CBZ or PDF files, or click to browse.</li>
          <li><strong>Adjust settings:</strong> Select your reader, then choose your preferred dithering algorithm and contrast level.</li>
          <li><strong>Convert:</strong> Click the convert button and watch the real-time preview.</li>
          <li><strong>Download:</strong> Save your XTC files and transfer them to your reader.</li>
        </ol>
      </section>

      <section className="content-section">
        <h2>About the XTC Format</h2>
        <p>
          XTC stores 1-bit black and white page images for compatible e-ink readers.
          XTC.js sizes each page for the reader you select: 480×800 for X4 and Sticky, or 528×792 for X3.
        </p>
      </section>

      <section className="content-section">
        <h2>Frequently Asked Questions</h2>
        <details className="faq-item">
          <summary>Are my files uploaded?</summary>
          <p>Your files are converted in your browser and are never uploaded. After your first visit, you can also convert files without an internet connection.</p>
        </details>
        <details className="faq-item">
          <summary>What dithering algorithm should I use?</summary>
          <p>For manga and comics with lots of screentones, <strong>Atkinson</strong> or <strong>Floyd-Steinberg</strong> work best. For PDFs and text-heavy documents, <strong>Atkinson</strong> with higher contrast is recommended.</p>
        </details>
        <details className="faq-item">
          <summary>Why are my pages split in half?</summary>
          <p>Landscape images, such as two-page spreads, can be split to fit your reader. Choose a split mode in the conversion settings, or select "No split" to keep each spread together.</p>
        </details>
        <details className="faq-item">
          <summary>Can I use this on mobile?</summary>
          <p>Yes! XTC.js works on any modern browser, including mobile devices. However, converting large files may be slower on phones due to limited processing power.</p>
        </details>
      </section>

      <section className="content-section">
        <h2>Privacy Policy</h2>
        <p>
          Your files and their names stay in your browser. After each conversion, the app tells our server
          whether the file was a PDF or something else, so we can count how many are made.
        </p>
        <p>
          If you use the manga search, the text you type goes through our server to nyaa.si, and we count
          the clicks on the download links in the results. The app loads its fonts from Google, and
          Cloudflare, which hosts the site, counts the visits. XTC.js doesn't use cookies or show ads.
        </p>
      </section>
    </div>
  )
}
