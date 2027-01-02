import before from '../../assets/blog/contrast-before.png'
import now from '../../assets/blog/contrast-now.png'

export function ContrastFigure() {
  return (
    <figure className="journal-figure">
      <div className="contrast-figure">
        <div><img src={before} width="315" height="205" alt="The text is smeared and has gray dots around every letter." /><strong>Before</strong></div>
        <div><img src={now} width="315" height="205" alt="The same text with clean black letters on white." /><strong>Now</strong></div>
      </div>
      <figcaption>Part of the same PDF page, converted with <strong>Contrast</strong> on <strong>Medium</strong>.</figcaption>
    </figure>
  )
}
