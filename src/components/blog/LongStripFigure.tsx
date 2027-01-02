import webtoon from '../../assets/blog/webtoon.webp'

export function LongStripFigure() {
  return (
    <figure className="journal-figure strip-figure">
      <img src={webtoon} width="1120" height="980" loading="lazy"
        alt="Two long comic strips on a table. The one on the left is cut into ten pieces with a gap after each one. The one on the right is whole." />
      <div className="figure-labels">
        <p><strong>Before</strong>10 screens<br />40% missing</p>
        <p><strong>Now</strong>18 screens<br />Whole page</p>
      </div>
      <figcaption>An 800×8000 page on a 480×800 screen. The gaps are the parts that got lost. Art from Pepper&amp;Carrot by David Revoy, CC BY 4.0.</figcaption>
    </figure>
  )
}
