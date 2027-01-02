import { createFileRoute } from '@tanstack/react-router'
import { BlogArticle } from '../components/blog/BlogArticle'
import { ContrastFigure } from '../components/blog/ContrastFigure'
import { LongStripFigure } from '../components/blog/LongStripFigure'
import { RequestsBanner, RequestsInvitation } from '../components/blog/RequestsBanner'
import { requestsPost } from '../lib/blog'

export const Route = createFileRoute('/blog/features-you-asked-for')({
  component: RequestsPost,
})

const REPO = 'https://github.com/varo6/xtcjs'

function RequestsPost() {
  return (
    <BlogArticle post={requestsPost} banner={<RequestsBanner />}>
      <section>
        <p>
          Many of the options in XTC.js began as a message from someone who was using it.
          The speech bubbles above are real titles from our <a href={`${REPO}/issues?q=is%3Aissue`}>issues
          page</a>, and all five features are in the app today. So are separate margin crops and the
          split for two-column papers, which two other readers asked for.
        </p>
        <p>This update adds more of your requests and fixes some problems we found along the way.</p>
      </section>
      <section>
        <h2>New in this update</h2>
        <h3>Merge and split XTCH files</h3>
        <p>
          <strong>Merge / Split</strong> now opens XTCH files and keeps their four gray levels. When you
          merge XTC or XTCH files, you can also create a chapter for each one. Akeni-NK suggested
          both in <a href={`${REPO}/issues/53`}>issue #53</a>.
        </p>
        <h3>JPEG XL pages</h3>
        <p>
          CBZ and CBR files with JPEG XL pages now convert like any other, and so do
          single <code>.jxl</code> images. Your browser needs to support the format, as Chrome 155,
          Firefox 158 and Safari 17 do. Twelve30 asked for this
          in <a href={`${REPO}/issues/37`}>issue #37</a>.
        </p>
        <h3>PDFs without a cover</h3>
        <p>
          The first page of a PDF was always kept whole, as if it were a cover. You can now
          uncheck <strong>Treat first page as cover</strong> in <strong>Advanced Settings</strong>, so a
          scanned book that starts directly with text is split from its first page. volkanoktar
          needed this for the book in <a href={`${REPO}/issues/50`}>issue #50</a>.
        </p>
        <h3>Reading direction</h3>
        <p>
          Double pages were always split in manga order. CBZ and CBR files now have
          a <strong>Reading Direction</strong> option. If you choose <strong>Comics (left to right)</strong>,
          the left page comes first. stunrelay suggested it
          in <a href={`${REPO}/issues/65`}>issue #65</a> and wrote the code.
        </p>
        <h3>Contrast on clean pages</h3>
        <p>
          On pages with little ink, like many PDFs, the contrast could smear the text or do nothing. Now
          each level makes the text a bit darker and the paper stays white.
        </p>
        <ContrastFigure />
        <div className="strip-section">
          <div>
            <h3>Long vertical pages</h3>
            <p>
              Very tall pages, like the ones in webtoons, lost part of the drawing when they were split
              into overlapping thirds. Now the whole page reaches your reader. We found this while looking
              into <a href={`${REPO}/issues/55`}>a report from vijaypatil141516</a>.
            </p>
            <p className="journal-note">The drawing shows an 800×8000 page split for a 480×800 screen.</p>
          </div>
          <LongStripFigure />
        </div>
        <h3>Speed and memory</h3>
        <p>
          The converter appears sooner and big files need less memory, which helps most on phones and
          older computers. If your browser can't save a converted file, you can still download it
          before you leave the page.
        </p>
        <table className="journal-table">
          <thead>
            <tr><th scope="col">What we measured</th><th scope="col">Before</th><th scope="col">Now</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row">First view on a slow connection</th><td>1.8 s</td><td>1.3 s</td></tr>
            <tr><th scope="row">Memory for a 150-page scanned PDF</th><td>2,100 MB</td><td>1,500 MB</td></tr>
            <tr><th scope="row">Memory for a 2,998-page XTCH file</th><td>1,802 MB</td><td>938 MB</td></tr>
          </tbody>
        </table>
        <p className="journal-note">Measured on our computer with a simulated slow connection. Memory is the highest point during the conversion.</p>
      </section>
      <section>
        <h2>What we're working on</h2>
        <p>
          Indogamer262 asked for the eegoread A4. The page size is ready, and we'd like someone to try
          it on a real reader before we add it. If you have one, tell us
          in <a href={`${REPO}/pull/73`}>pull request #73</a>.
        </p>
      </section>
      <section>
        <h2>Tell us your idea</h2>
        <p>
          XTC.js is free and open source, and we'd like it to fit the way you read. If you miss
          something, or something doesn't work, open an issue on GitHub and tell us about it. You need
          a GitHub account, but you don't need to write any code.
        </p>
        <p>
          If it's a problem, include your reader, your browser and the settings you used. A page that
          shows the problem helps us a lot. If it's an idea, tell us what you'd like to do and on
          which reader.
        </p>
        <p>Thank you to everyone who has written to us so far.</p>
        <RequestsInvitation href={`${REPO}/issues/new`} />
      </section>
    </BlogArticle>
  )
}
