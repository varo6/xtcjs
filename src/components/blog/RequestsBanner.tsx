const INK = '#36142f'
const TINT = '#f0c6bf'
const LIGHT = '#fff6f1'
const RED = '#b53a2b'

const PANELS = {
  jpegXl: '12,12 262,12 232,172 12,172',
  twoBit: '274,12 470,12 494,172 244,172',
  zip: '482,12 708,12 708,172 506,172',
  cover: '12,184 306,184 328,348 12,348',
  flipped: '318,184 502,184 478,348 340,348',
  next: '514,184 708,184 708,348 490,348',
}

/** A speech bubble. The outline is drawn first so the tail and the ellipse share one edge. */
function Bubble({ cx, cy, rx, ry, tail, lines = [], outline = INK, fontSize = 22 }: {
  cx: number
  cy: number
  rx: number
  ry: number
  tail: string
  lines?: string[]
  outline?: string
  fontSize?: number
}) {
  return (
    <g>
      <g fill={outline} stroke={outline} strokeWidth="5" strokeLinejoin="round">
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        <polygon points={tail} />
      </g>
      <g fill={LIGHT}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
        <polygon points={tail} />
      </g>
      <text x={cx} textAnchor="middle" fill={INK} fontSize={fontSize} fontWeight="700" letterSpacing="-.5">
        {lines.map((line, i) => (
          <tspan key={line} x={cx} y={cy + fontSize * 0.36 + (i - (lines.length - 1) / 2) * 25}>{line}</tspan>
        ))}
      </text>
    </g>
  )
}

/** Lines that point at the middle of a panel, as in an action scene. */
function speedLines(cx: number, cy: number, inner: number, outer = 220): string {
  return Array.from({ length: 46 }, (_, i) => {
    const angle = (i / 46) * Math.PI * 2
    const near = inner + ((i * 37) % 23)
    const spread = 0.022 + ((i * 13) % 5) * 0.006
    const at = (a: number, r: number) => `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`
    return `M${at(angle, near)}L${at(angle - spread, outer)}L${at(angle + spread, outer)}Z`
  }).join('')
}

export function RequestsBanner() {
  return (
    <svg className="post-banner" viewBox="0 0 720 360" role="img"
      aria-label="A comic page. Five speech bubbles carry the titles of requests from GitHub: JPEG-XL support, 2-bit xtch output, download one zip file, option to change cover orientation and flipped landscape feature. The last bubble is empty.">
      <defs>
        {[1.1, 1.8, 2.5, 3.2].map((r, i) => (
          <pattern key={r} id={`requests-tone-${i}`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx="4" cy="4" r={r} fill={INK} />
          </pattern>
        ))}
        {Object.entries(PANELS).map(([name, points]) => (
          <clipPath key={name} id={`requests-${name}`}><polygon points={points} /></clipPath>
        ))}
      </defs>
      <rect width="720" height="360" fill={TINT} />
      {Object.entries(PANELS).map(([name, points]) => (
        <polygon key={name} points={points} fill={name === 'zip' ? INK : LIGHT} />
      ))}

      <g clipPath="url(#requests-jpegXl)">
        {[0, 1, 2, 3].map(i => <rect key={i} x="0" y={92 + i * 20} width="270" height="20" fill={`url(#requests-tone-${i})`} />)}
        <g transform="rotate(10 200 150)">
          <rect x="166" y="96" width="76" height="120" rx="8" fill={TINT} stroke={INK} strokeWidth="3" />
          <rect x="174" y="104" width="60" height="90" fill={LIGHT} stroke={INK} strokeWidth="2" />
          <circle cx="216" cy="120" r="7" fill={INK} />
          <path d="m174 158 22-30 18 26 8-10 12 16v34h-60Z" fill={INK} />
        </g>
        <Bubble cx={96} cy={70} rx={74} ry={40} tail="122,100 146,92 164,126" lines={['JPEG-XL', 'support']} />
      </g>

      <g clipPath="url(#requests-twoBit)">
        <path d={speedLines(369, 92, 92)} fill={INK} />
        <Bubble cx={369} cy={88} rx={80} ry={44} tail="346,122 372,126 348,160" lines={['2-bit xtch', 'output?']} />
      </g>

      <g clipPath="url(#requests-zip)">
        {[[522, 128, -16], [560, 146, 9], [668, 128, 15], [632, 150, -7]].map(([x, y, turn]) => (
          <g key={x} transform={`rotate(${turn} ${x} ${y})`}>
            <rect x={x - 18} y={y - 24} width="36" height="48" fill={TINT} stroke={INK} strokeWidth="2" />
            <path d={`M${x - 12} ${y - 14}h24v14h-24zM${x - 12} ${y + 6}h10v11h-10zM${x + 3} ${y + 6}h9v11h-9z`} fill={INK} />
          </g>
        ))}
        <Bubble cx={604} cy={70} rx={88} ry={42} tail="584,104 610,106 598,136" lines={['download one', 'zip file']} />
      </g>

      <g clipPath="url(#requests-cover)">
        <circle cx="52" cy="226" r="24" fill={TINT} stroke={INK} strokeWidth="3" />
        <path d="m0 320 54-62 40 44 34-30 60 62 50-26 100 50H0Z" fill="url(#requests-tone-2)" stroke={INK} strokeWidth="3" />
        <path d="M0 340c60-26 110-20 170-4s110 2 170-14v40H0Z" fill={INK} />
        <Bubble cx={198} cy={242} rx={98} ry={50} tail="128,272 156,284 112,310" lines={['Option to', 'Change Cover', 'Orientation?']} />
      </g>

      <g clipPath="url(#requests-flipped)">
        <rect x="310" y="290" width="200" height="70" fill="url(#requests-tone-1)" />
        <g stroke={INK} strokeWidth="3">
          <rect x="372" y="306" width="74" height="48" rx="6" fill={TINT} />
          <rect x="382" y="313" width="48" height="34" fill={LIGHT} strokeWidth="2" />
          <path d="M360 330a50 34 0 0 1 20-32m-2 12 3-13-13-1" fill="none" />
        </g>
        <Bubble cx={411} cy={238} rx={72} ry={46} tail="418,278 440,274 434,302" lines={['Flipped', 'Landscape', 'feature']} />
      </g>

      <g clipPath="url(#requests-next)">
        <Bubble cx={602} cy={254} rx={80} ry={46} tail="574,290 600,296 572,328" outline={RED} />
        <path d="M602 236v36" stroke={RED} strokeWidth="4" />
      </g>

      {Object.entries(PANELS).map(([name, points]) => (
        <polygon key={name} points={points} fill="none" stroke={name === 'next' ? RED : INK} strokeWidth="3.5" strokeLinejoin="round" />
      ))}
    </svg>
  )
}

/** The empty panel of the banner, filled with an invitation to write to us. */
export function RequestsInvitation({ href }: { href: string }) {
  return (
    <a href={href} className="journal-invitation" aria-label="Open an issue on GitHub">
      <svg viewBox="0 0 650 210" aria-hidden="true">
        <clipPath id="invitation-panel"><polygon points="6,6 644,6 622,204 6,204" /></clipPath>
        <g clipPath="url(#invitation-panel)">
          <rect width="650" height="210" fill={LIGHT} />
          <path d={speedLines(320, 98, 128, 460)} fill={TINT} />
          <Bubble cx={320} cy={94} rx={212} ry={58} tail="236,136 284,146 226,186" lines={['Open an issue on GitHub']} outline={RED} fontSize={31} />
        </g>
        <polygon points="6,6 644,6 622,204 6,204" fill="none" stroke={RED} strokeWidth="4" strokeLinejoin="round" />
      </svg>
    </a>
  )
}
