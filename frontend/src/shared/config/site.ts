export const site = {
  url: 'https://blog.stv.pm',
  author: 'Steven Lynn',
  handle: 'stvlynn',
  repository: 'https://github.com/stvlynn/blog.stv.pm',
  links: {
    github: 'https://github.com/stvlynn',
    x: 'https://x.com/Stv_Lynn',
  },
} as const;

/**
 * Files next to a post that are served verbatim instead of going through the
 * image pipeline: embedded HTML documents and video.
 */
export const passthroughAssetExtensions = ['.html', '.mov', '.mp4', '.webm', '.pdf'] as const;

/** Public URL prefix that a post and its passthrough assets live under. */
export const postsBasePath = '/posts';
