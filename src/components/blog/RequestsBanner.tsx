import cover from '../../assets/blog/requests-cover.webp'
import thumbsUp from '../../assets/blog/thumbs-up.webp'

export function RequestsBanner() {
  return (
    <img className="post-banner" src={cover} width="1440" height="720"
      alt="Small black and white readers on a coral table, each with a face from the comic Pepper&Carrot by David Revoy. In the middle, Pepper cheers with her cat Carrot on her arm." />
  )
}

/** The link at the end of the post. */
export function RequestsInvitation({ href }: { href: string }) {
  return (
    <a href={href} className="journal-invitation">
      <img src={thumbsUp} width="760" height="500" loading="lazy" alt="" />
      <span>Open an issue on GitHub <span aria-hidden="true">↗</span></span>
    </a>
  )
}
