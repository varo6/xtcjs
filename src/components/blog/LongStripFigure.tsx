const INK = '#1e1a17'
const PAPER = '#fffdf8'

/** Rows of an 800×8000 page that the ten screens of the old split left out, in tenths of a pixel. */
const MISSING_ROWS = Array.from({ length: 9 }, (_, i) => ({ y: (i * 835 + 480) / 10, height: 35.5 }))

function Strip({ missing }: { missing: boolean }) {
  return (
    <svg viewBox="-1 -1 82 802" aria-hidden="true">
      <defs>
        <pattern id="strip-tone" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="2.5" cy="2.5" r="1.1" fill={INK} />
        </pattern>
      </defs>
      <rect width="80" height="800" fill={PAPER} />
      <rect width="80" height="150" fill="url(#strip-tone)" />
      <path d="M0 150q20-16 40 0t40 0v20H0Z" fill={PAPER} />
      <g fill={PAPER} stroke={INK} strokeWidth="1.5">
        <path d="M-6 236q4-18 20-14 8-16 24-6 16-4 16 12 6 8-4 8Z" />
        <path d="M34 388q2-16 18-12 8-14 22-4 14 0 12 16Z" />
        <path d="M-8 486q4-14 16-10 10-14 22-2 14 0 10 12Z" />
      </g>
      <path d="m0 690 22-62 16 30 20-48 22 54v60H0Z" fill="url(#strip-tone)" stroke={INK} strokeWidth="1.5" />
      <path d="M0 742q40-26 80-8v66H0Z" fill={INK} />
      <path d="M44 62C70 130 10 180 22 250s52 90 40 160-52 80-44 150 46 70 34 130q-4 20-10 34" fill="none" stroke="#b53a2b" strokeWidth="3.5" />
      <path d="m44 12 22 24-22 28-20-28Z" fill="#b53a2b" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M44 12v52M24 36h42" stroke={INK} strokeWidth="1.5" />
      <g stroke={PAPER} strokeWidth="1.5" fill={INK}>
        <path d="M31 764q0-26 9-26t9 26Z" />
        <circle cx="40" cy="731" r="6" />
      </g>
      {missing && MISSING_ROWS.map(({ y, height }) => (
        <rect key={y} className="strip-gap" x="-1" y={y} width="82" height={height} />
      ))}
      <rect width="80" height="800" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function LongStripFigure() {
  return (
    <figure className="journal-figure">
      <div className="strip-figure">
        <Strip missing />
        <p><strong>Before</strong>10 screens<br />40% of the page missing</p>
        <Strip missing={false} />
        <p><strong>Now</strong>18 screens<br />The whole page</p>
      </div>
      <figcaption>An 800×8000 page split into overlapping thirds for a 480×800 screen.</figcaption>
    </figure>
  )
}
