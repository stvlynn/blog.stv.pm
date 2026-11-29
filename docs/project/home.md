# Homepage (`apps/home`)

Steven Lynn's personal homepage, served at <https://stv.pm>. It is one page, published in English (default, at `/`), Japanese (`/ja`) and Simplified Chinese (`/zh`); an EN · JA · ZH switcher and the theme toggle sit in a raised capsule at the top, the same capsule as the blog's header:

1. The name, set in the shared display face, and a two-line introduction: building foundations for the next generation of humans and agents, on the way to AGI. Roles live under **Work**, not here.
2. **Work** — Tencent (product manager, now) and Dify (operations, before), each with a square logo.
3. **Writing** — the blog's five latest published posts, newest first, with their dates, and a link to the blog. The titles and links follow the blog edition for the reader's language (`site.blog.editions`): Chinese → the Chinese edition at `/`, English and Japanese → the English edition at `/en/` (the blog has no Japanese edition).
4. **Photos** — the twelve latest photographs from https://unsplash.com/@stvlynn, with a lightbox.
5. **Coffee chat** — one line and Feishu's (Lark) Scheduler inline embed (`site.coffeeChat.embedUrl`, 626px tall) to book a call on the page; a link next to the heading opens the full scheduler in a new tab.
6. **Elsewhere** — X, Telegram, GitHub, Unsplash.
7. **Sign-off** — closes the page where a call to action would sit: a drawer that opens with the scroll onto Voyager 1's *Pale Blue Dot* (NASA/JPL-Caltech, public domain). It rises as a rounded sheet, widens to full screen and pins, showing the original handwritten signature image (`shared/assets/signature.png`) as drawn. The photograph is shown as is, with nothing drawn over it, and the footer sits on the pale band of sunlight at the bottom.

The Open Graph image (`frontend/app/opengraph-image.tsx`, rendered at build time) is a solid white vector trace of the signature over the same photograph, with no text.

Goals: a restrained, typographic layout after https://chloemaillot.fr (one narrow column, quiet section headings, content first) and purposeful motion (entrance reveals, a gliding hover pill on lists, a thumbnail-to-viewer morph, a view-transition theme switch, a scroll-driven drawer for the sign-off), all of it respecting `prefers-reduced-motion`. Photos are captured from Unsplash at build time; rebuild and redeploy to publish fresh ones. No CMS, client-side data fetching, analytics or tracking.

Paths below are relative to `apps/home/`.

## Overview

One Next.js application (`frontend/`) renders a single statically generated page. On the server it calls the DDD backend (`backend/src/`), which reads two external sources. Nothing is fetched from the browser except images.

```text
                      build time only
+---------------------+   loadHome()   +------------------------------+
| frontend/app/[[...  | -------------> | backend/src/interfaces/web   |
| locale]]/page       |                | composition root             |
+---------------------+                +------------------------------+
          |                                          |
          v                                          v
+---------------------+                +------------------------------+
| frontend/src        |                | application/home/get-home    |
| FSD: pages/home ->  |                | (use case, returns DTOs)     |
| widgets -> features |                +------------------------------+
| -> entities ->      |                    |                  |
| shared              |                    v                  v
+---------------------+     +-----------------------+ +-----------------------+
                            | ContentPostRepository | | UnsplashPhotoRepository |
                            +-----------------------+ +-----------------------+
                                       |                          |
                                       v                          v
                            content/posts/*/index.md   api.unsplash.com/users/stvlynn/photos
                            (this repository)
```

## Directory layout

```text
frontend/
  app/                 Next.js routing only: [[...locale]]/{layout,page}.tsx, global-not-found.tsx,
                       icon.svg, opengraph-image.tsx
  pages/               empty on purpose (keeps Next.js off src/pages)
  src/
    app/               FSD app layer: root layout, theme provider, global CSS, metadata,
                       locale route params, 404 page, Open Graph image
    pages/home/        the homepage composition
    widgets/           intro, work, photo-wall, coffee-chat, elsewhere, sign-off,
                       site-header, site-footer
    features/          toggle-theme, switch-language
    entities/          photo, post (types = backend DTOs, plus pure helpers: image URLs, post links, dates)
    shared/            assets (Pale Blue Dot, signature), config, i18n (all copy), lib, ui (motion, brand, section)
backend/src/
  domain/              Photo, Post, repository ports, errors
  application/home/    getHome use case and DTOs
  infrastructure/      env config, the blog content and Unsplash adapters, HTTP helpers
  interfaces/web/      loadHome(): wires adapters into the use case
```

## Module boundaries

| Module | Responsibility | Example |
|--------|----------------|---------|
| `frontend/app` | Next.js routes; the only place that calls the backend | `[[...locale]]/page.tsx` calls `loadHome()` |
| Frontend `app` | Document shell, providers, tokens | `RootLayout`, `globals.css` |
| Frontend `pages` | Page composition | `HomePage` |
| Frontend `widgets` | One block of the page each | `PhotoWall`, `Work` |
| Frontend `features` | User scenarios | `ThemeToggle` |
| Frontend `entities` | Photo type and pure helpers | `photoUrl` |
| Frontend `shared` | Copy, config, primitives, beUI motion components | `getCopy`, `SharedLayoutBg`, `ScrollDrawer` |
| Backend `interfaces` | Composition root for the web route | `loadHome` |
| Backend `application` | Use cases returning DTOs | `getHome` |
| Backend `domain` | Entities and ports | `Photo`, `PhotoRepository` |
| Backend `infrastructure` | Content sources and configuration | `ContentPostRepository`, `UnsplashPhotoRepository` |

Import direction is enforced by ESLint (`eslint.config.mjs`): FSD layers import only downward and only through a slice's `index.ts`; `domain` imports nothing outside itself; `application` does not import `infrastructure` or `interfaces`.

## Cross-cutting concerns

- **Frontend/backend contract** — `backend/src/application/home/dto.ts`. The frontend entities re-export `PhotoDto` as `Photo` and `PostDto` as `Post` (documented exception to "entities import only from shared").
- **Latest posts** — `ContentPostRepository` reads the frontmatter of `content/posts/*/index.md` (path from `BLOG_POSTS_DIR`, default `../../content/posts` relative to `apps/home`, where every script runs) with the blog's own rules: a folder with an `index.md` is a post, `draft: true` is not published, newest `date` first. It reads only `title.zh`, `title.en` and `date`; the blog's schema stays the authority, and a post this adapter cannot map fails the build. Because the posts come from the same commit, the homepage and the blog never disagree about what is published; the homepage's Worker rebuilds when `content/posts/` changes (see [`../operations/deployment.md`](../operations/deployment.md)).
- **Error handling** — adapters raise `UpstreamError` or `ConfigurationError`. Nothing is swallowed: a failed source fails the render. A failed source fails the build; the previous deployment stays online until a successful build is deployed.
- **Copy and languages** — every visible string lives in `frontend/src/shared/i18n/{en,ja,zh}.ts`; `ja` and `zh` are typed against English (`Dictionary`), and a test checks they have exactly the same keys. Components take a `locale` prop and read `getCopy(locale)`. Addresses and handles live in `frontend/src/shared/config/site.ts`. Unsplash descriptions come from their source and are not translated.
- **Locale routing** — the root layout is the optional catch-all `app/[[...locale]]`: no segment is English at `/`, one segment is `/ja` or `/zh`. All three pages are prerendered (`generateStaticParams`, `dynamicParams = false`), each with its own `<html lang>` (`en`, `ja`, `zh-CN`) so browsers pick the regional CJK glyphs, `hreflang` alternates, `og:locale` and a per-locale CJK font fallback (the `:lang()` font stacks in `@stv/design`). Because each locale is its own root layout, switching languages is a full page load. With no root layout at `app/`, the 404 page is `app/global-not-found.tsx` (`experimental.globalNotFound`), in English. `TextReveal` animates CJK text one character at a time (`splitTextUnits`) so lines without spaces still wrap.
- **Cursor** — on devices with a fine pointer the whole site uses its own arrow cursor, filled with the signature heart's pink (`#fba1a1`) and outlined in white; links and buttons show the same arrow slightly larger. They are native CSS cursors (SVG data URIs with 1x/2x `image-set`) in `globals.css`, so they appear with the first paint and never trail the pointer. Do not add `cursor-*` utilities that would bring back system cursors. Small controls (the theme toggle, the language switcher, the photo viewer's close/previous/next) are wrapped in `Magnetic` (`shared/ui/motion`): over them the cursor hides and a heart-pink highlight (`--heart-glow`) takes its place, leaning toward the pointer further than the control's content, then both spring back on leave. Disabled controls and touch input are left alone.
- **Third-party embed** — the coffee chat section renders Feishu's `scheduler-inline-widget` element in the static HTML and loads `scheduler-widget.js` with `next/script` (`lazyOnload`), i.e. after hydration, so the iframe the script injects never conflicts with React. It is the only third-party script on the site.
- **Design** — `frontend/src/app/styles/globals.css` imports `@stv/design` (Navy Ink colors, Sunbeam's materials, the shared type and foundation; see [`frontend/design-system.md`](../frontend/design-system.md)) and adds only what is the homepage's own: the colors of its artwork and brand marks, the cursor and the theme transition. Light/dark via `next-themes` (`.dark` on `<html>`). Next.js traces from the workspace root (`next.config.ts`), so it sees the design package and pnpm's store.
- **Pale Blue Dot** — `shared/assets/pale-blue-dot.jpg` is served through `next/image` as the original exported asset (no runtime image optimizer) in the sign-off drawer, loaded eagerly with the page together with `signature.png` (both are preloaded in `<head>`) so the drawer never opens onto an empty frame, and read from disk by the Open Graph route. `PALE_BLUE_DOT.earth` records where Earth sits in the frame; the drawer keeps that point in view at every aspect ratio. Nothing is overlaid on the photograph. Colours on the photo come from theme-independent tokens (`--photo-night`, `--on-photo-glow`).
- **Images** — gallery images are hot-linked from Unsplash's CDN (`urls.raw` plus imgix sizing), as Unsplash's API guidelines require; links back carry `utm_source=stv.pm&utm_medium=referral`.

## Technology stack

- Runtime: Node.js 24 (root `.nvmrc`), pnpm 9 workspace
- Framework: Next.js 16 App Router with static export (`output: 'export'`), React 19, TypeScript 5.9
- Styling: Tailwind CSS 4 on `@stv/design`: Navy Ink, Sunbeam materials, Fraunces / IBM Plex Sans / JetBrains Mono (self-hosted through Fontsource)
- Motion: `motion` 13; components adapted from beUI (https://beui.dev)
- Icons: `lucide-react`, `simple-icons` (social), LobeHub marks (company logos)
- Tests: Vitest
- Hosting: Cloudflare Workers Static Assets (no server runtime or resource bindings), or any static host (see [`../operations/deployment.md`](../operations/deployment.md#homepage-stvpm))
