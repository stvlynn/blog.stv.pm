# Homepage

`apps/blog/src/app/pages/[...homeLocale].astro` generates English at `/`, Japanese at `/ja/` and Chinese at `/zh/`. The Astro route resolves metadata and published articles, prerenders `@stv/home` as a React island and hydrates it. Japanese links to the English blog edition.

`apps/home/frontend/src` holds the homepage's components and dictionaries. The page uses the blog's document shell, design package, theme script, header menu and footer: before the island the route renders the blog's language and theme menu (the homepage's three locales, and the Dark mode switch) as a plain icon button that fades in after the intro, and after it the blog's `SiteFooter` (signature, years, feed, source and social links), both in the homepage's column. Theme preference is the shared `theme` key, so a choice made on either surface holds on both. Hover, press and chrome come from `@stv/design` (`list-row`, `pressable`, `capsule`, `material-thumb`); the homepage has no cursor, hover effects or theme control of its own. It keeps its photo viewer and Motion entrances. The Feishu scheduler script loads after React hydration.

The gallery images and attribution are read from `apps/home/photos.json`. The snapshot was initially taken from the live stv.pm homepage. The optional update command uses the Unsplash adapter to refresh the metadata. Photos are served directly by Unsplash's CDN. The Pale Blue Dot photograph is used only by the homepage's Open Graph card (`/opengraph-image.png`). [Refresh procedure](../operations/local-dev.md#updating-the-gallery)

## Avatar

The intro starts with the owner's GitHub avatar, loaded from GitHub's avatar host by login (`avatars.githubusercontent.com/stvlynn?s=…`, 1×, 2× and 3× sources; `entities/profile`). It is in the prerendered page, a new avatar shows up without a deploy (GitHub caches it for five minutes), and the build makes no GitHub request: an unauthenticated REST call from Cloudflare's shared build machines hits GitHub's hourly limit and failed deploys.

## Notes and stories

Notes and stories are *moments*: issues that `stvlynn` opens on this repository. The reader's browser lists the open issues from GitHub's public API after hydration (`GET /repos/stvlynn/stv/issues?creator=stvlynn`, bodies as GitHub's sanitized HTML), so posting one needs no deploy. Issues by anyone else, pull requests and issues without a kind label are ignored.

| Label | Effect |
| --- | --- |
| `note` | The title is shown in a thought bubble over the avatar, like an Instagram note ("Obsessed with…"). Only the newest live note shows. |
| `story` | The avatar wears a story ring and opens the story viewer. The title is the story's caption; the body's first image fills the slide, and the rest of the body is its text. |
| `ttl:<n>h`, `ttl:<n>d`, `ttl:<n>w` | How long the moment lives, counted from when the issue was opened. Without one it lives 24 hours; with several, the longest wins. |

An issue labelled both `note` and `story` is both. The rules live in `apps/home/backend/src/domain/moment/moment.ts`.

- **Ring.** A cornflower sweep that draws itself on while there are stories this browser has not watched; a quiet hairline once all have been watched. Watched stories are kept in `localStorage` (`stories-seen`).
- **Viewer.** Opens as a circle growing out of the avatar and closes back into it. Each story runs five seconds plus 40 ms per character (at most fifteen), shown by a segment at the top. Tap the right of a story to go on, the left to go back, hold to pause, pull down or press Escape to close; arrow keys and Space work from the keyboard. Each story links to its issue for replies. GitHub serves pictures in issue bodies through signed links that expire five minutes after the API answered, so opening the viewer more than four minutes after the moments were read reads them again first; the open story is kept by issue number across that refresh.
- **Expiry.** The site hides a moment as soon as its time is up. `.github/workflows/moments.yml` runs `apps/home/scripts/expire-moments.ts` every hour with the workflow's token and closes the issues whose moments have all expired. Run it by hand from the Actions tab (`workflow_dispatch`), or locally with `GITHUB_TOKEN=… pnpm --filter @stv/home expire:moments`.

The labels `note`, `story` and the `ttl:*` labels you use must exist on the repository.
