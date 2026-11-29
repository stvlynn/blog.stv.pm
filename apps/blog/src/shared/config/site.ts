export const site = {
  url: 'https://stv.pm',
  author: 'Steven Lynn',
  handle: 'stvlynn',
  repository: 'https://github.com/stvlynn/blog.stv.pm',
  links: {
    github: 'https://github.com/stvlynn',
    x: 'https://x.com/Stv_Lynn',
  },
  /**
   * Comments are GitHub Discussions on this repository, shown by giscus.
   * The ids come from GitHub's GraphQL API (`repository.id` and the
   * discussion category's `id`).
   */
  comments: {
    repo: 'stvlynn/blog.stv.pm',
    repoId: 'R_kgDOV9qoRg',
    category: 'Announcements',
    categoryId: 'DIC_kwDOV9qoRs4DMFA4',
  },
} as const;

/**
 * Files next to a post that are served verbatim instead of going through the
 * image pipeline: embedded HTML documents and video.
 */
export const passthroughAssetExtensions = ['.html', '.mov', '.mp4', '.webm', '.pdf'] as const;

/** Public URL prefix that a post and its passthrough assets live under. */
export const blogBasePath = '/blog';
export const postsBasePath = '/posts';
