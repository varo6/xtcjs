import page from '../../assets/blog/contrast.webp'

export function ContrastFigure() {
  return (
    <figure className="journal-figure contrast-figure">
      <img src={page} width="1300" height="800" loading="lazy"
        alt="The first page of Alice's Adventures in Wonderland on a reader. On the left half the letters are smudged, with gray dots around them. On the right half they are clean and black on white." />
      <div className="figure-labels"><strong>Before</strong><strong>Now</strong></div>
      <figcaption>One page of <cite>Alice's Adventures in Wonderland</cite>, from a PDF made of page images, converted with <strong>Contrast</strong> on <strong>Medium</strong>.</figcaption>
    </figure>
  )
}
