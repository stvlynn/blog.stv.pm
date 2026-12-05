/** What a story slide shows: its first image as the picture, and the rest of the body as text. */
export interface StoryContent {
  image: { src: string; alt: string } | null
  /** Sanitized HTML from GitHub, without the image that became the picture. */
  html: string
}

/**
 * Splits a story's body (GitHub's rendered issue HTML). GitHub wraps a
 * pasted image in a link to itself inside a paragraph; the link and the
 * paragraph go with the image when they hold nothing else.
 */
export function storyContent(html: string): StoryContent {
  const body = new DOMParser().parseFromString(html, 'text/html').body
  const img = body.querySelector('img')
  if (!img) return { image: null, html: body.innerHTML.trim() }

  const image = { src: img.src, alt: img.alt }
  let removed: Element = img
  for (
    let parent = img.parentElement;
    parent && parent !== body && parent.children.length === 1 && !parent.textContent?.trim();
    parent = parent.parentElement
  ) {
    removed = parent
  }
  removed.remove()
  return { image, html: body.innerHTML.trim() }
}

/** Plain-text length of a story, to give longer ones more time on screen. */
export function storyTextLength(text: string, html: string): number {
  const body = new DOMParser().parseFromString(html, 'text/html').body
  return text.length + (body.textContent?.trim().length ?? 0)
}
