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

function RequestsCover() {
  return (
    <figure className="journal-cover">
      <RequestsBanner />
      <figcaption>
        The art in this post is from <a href="https://www.peppercarrot.com/en/webcomic/ep06_The-Potion-Contest.html">Pepper&amp;Carrot, episode 6</a>, by
        David Revoy, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We cropped and rearranged it, and
        converted it with XTC.js.
      </figcaption>
    </figure>
  )
}

function RequestsPost() {
  return (
    <BlogArticle post={requestsPost} banner={<RequestsCover />}>
      <section>
        <p>
          Hi, and thank you for being here. So much of what you see in XTC.js today exists because
          someone took a few minutes to write to us. One of you wanted real gray tones, another wanted
          to download everything in a single file, and someone else just wanted to turn the cover the
          right way up. All of that is in the app now, and we love getting those messages.
        </p>
        <p>
          This update brings more of your ideas, along with a few fixes we made on the way. Here's what's
          new, with a big thank you to the people who asked for it.
        </p>
      </section>
      <section>
        <h2>What's new</h2>
        <h3>Merge and split XTCH files</h3>
        <p>
          If you keep your library in XTCH, this one is for you. <strong>Merge / Split</strong> now opens
          those files and keeps their four gray levels. When you join several volumes, you can also give
          each one its own chapter. Thank you, Akeni-NK, for suggesting it
          in <a href={`${REPO}/issues/53`}>issue #53</a>.
        </p>
        <h3>JPEG XL pages</h3>
        <p>
          Comics saved as JPEG XL now convert like any other, and so do single <code>.jxl</code> images.
          You'll need a browser that can open them, like Chrome 155, Firefox 158, Safari 17 or anything
          newer. Twelve30 asked us about this in <a href={`${REPO}/issues/37`}>issue #37</a>, and we're
          happy we can finally say yes.
        </p>
        <h3>Books that start without a cover</h3>
        <p>
          XTC.js used to think the first page of every PDF was a cover, so it never split it. Then
          volkanoktar told us about reading scanned books on a small screen
          in <a href={`${REPO}/issues/50`}>issue #50</a>. If your book starts straight with the text, you
          can now uncheck <strong>Treat first page as cover</strong> in <strong>Advanced Settings</strong>.
        </p>
        <h3>Comics that read from left to right</h3>
        <p>
          We started out with manga, so double pages were always split from right to left. If you're
          reading a Western comic, choose <strong>Comics (left to right)</strong> under <strong>Reading
          Direction</strong> and the left page will come first. stunrelay suggested it
          in <a href={`${REPO}/issues/65`}>issue #65</a> and then wrote the code too, which made our day.
        </p>
        <h3>Clearer text in your PDFs</h3>
        <p>
          Turning up the contrast smudged the letters in some PDFs and did nothing at all in others, and we
          weren't happy with that. Now each level makes the text a little darker and the paper stays white.
        </p>
        <ContrastFigure />
        <h3>The whole webtoon</h3>
        <p>
          Webtoon pages can be very, very long. When we split them into overlapping thirds, some of
          the drawing got lost between one screen and the next. Now you get all of it. We found the
          problem thanks to <a href={`${REPO}/issues/55`}>a report from vijaypatil141516</a>.
        </p>
        <LongStripFigure />
        <h3>Faster to open, easier on your phone</h3>
        <p>
          XTC.js now opens sooner and needs less memory for big files. You'll notice it most on a phone
          or an older computer. And if your browser can't save a converted file, you can still download
          it before you leave the page.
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
        <p className="journal-note">We measured this on our own computer with a simulated slow connection. Memory is the highest point during the conversion.</p>
      </section>
      <section>
        <h2>What we're working on</h2>
        <p>
          We're looking forward to adding more devices to XTC.js. Right now you can pick the XTEink X4, X4
          Pro and X3 or the reTerminal Sticky, and we'd love to see that list grow.
        </p>
        <p>
          Thank you, Indogamer262, for sending us the code for the eegoread A4
          in <a href={`${REPO}/pull/52`}>pull request #52</a>. We'll add it once it's been tested on a real one.
        </p>
        <p>
          If your reader isn't there yet, tell us which one you have. And if you can try a test file on it
          for us, even better, because we can't have every reader at home.
        </p>
      </section>
      <section>
        <h2>Tell us your idea</h2>
        <p>
          XTC.js is free and open source, and we want it to feel right for the way you read. If you miss
          something, or something isn't working for you, we'd love to hear about it. All you need is a
          GitHub account, and you don't have to write any code.
        </p>
        <p>
          If something went wrong, tell us your reader, your browser and the settings you used. A page that
          shows the problem helps us a lot. If you have an idea, tell us what you'd like to do and which
          reader you use.
        </p>
        <p>Thank you for reading, for writing to us and for using XTC.js. We can't wait to see what you ask for next.</p>
        <RequestsInvitation href={`${REPO}/issues/new`} />
      </section>
    </BlogArticle>
  )
}
