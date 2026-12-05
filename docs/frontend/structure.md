# Frontend structure

The Astro application and the React homepage package both follow FSD. Styling for both is in [`design-system.md`](design-system.md).

## Blog (`apps/blog`)

Path aliases (`tsconfig.json`): `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`.

```text
apps/blog/src/
  app/                    Astro srcDir: routing entry, layout, styles, content config
    pages/                route files (see docs/project/blog.md)
    layouts/{SiteShell,Document}.astro
    markdown/             remark/rehype plugins for the markdown dialect
    music/                build-time lookup of a `music:` song and its lyrics (called from the content schema)
    integrations/         post-assets: serves and copies embedded HTML and video
    styles/               global.css (imports @stv/design), tokens.css, tokens.ts, prose.css, figures.css, transitions.css
  pages/<screen>/         FSD pages
  widgets/<block>/
  features/<scenario>/
  entities/{post,topic,info-page,glossary,highlight,track}/
  shared/{config,i18n,lib,ui}/
```

- Blog-only tokens and utilities go in `app/styles/tokens.css`: the page column and measure, the header's size, the figure kit's tokens, Shiki's colors.
- Components that `@apply` utilities (`material-*`, `capsule`, `pressable` …) start their `<style>` with `@reference` to `app/styles/global.css`.
- Astro bundles each component `<script>` once. Initialise with `onPageLoad()` from `shared/lib` and return a cleanup function. On a page without the client router (the homepage, which renders the blog's footer) it runs once as the module loads.

## Homepage (`apps/home`)

The homepage package keeps its FSD layers in `frontend/src/`:

| FSD layer | Path | Contents |
|-----------|------|----------|
| `app` | `src/app/` | Public React entry and homepage styles |
| `pages` | `src/pages/` | `home` |
| `widgets` | `src/widgets/` | `intro`, `work`, `writing`, `photo-wall`, `coffee-chat`, `elsewhere` |
| `features` | `src/features/` | `view-stories` (loads moments, the note bubble, story ring and viewer) |
| `entities` | `src/entities/` | `photo`, `post`, `moment`, `profile` |
| `shared` | `src/shared/` | `assets`, `config`, `i18n`, `lib`, `ui/{motion,brand,section,avatar}` |

The Astro homepage route resolves the locale, metadata, posts and avatar, hydrates the public `@stv/home` component (which loads the GitHub avatar itself) and renders the blog's language and theme menu before it and the blog's footer after it. The blog's `tsconfig.json` maps `@/*` and `@backend/*` to this package. Widgets and features take the locale and get their strings from `getCopy(locale)`.

Path aliases: `@/app`, `@/pages/*`, `@/widgets/*`, `@/features/*`, `@/entities/*`, `@/shared/*`, and `@backend/*` for `backend/src/*`. ESLint (`apps/home/eslint.config.mjs`) rejects upward imports and imports of slice internals.

`shared/ui/motion` holds components adapted from [beUI](https://beui.dev) (`TextReveal`, `ImageViewer`, `PresenceGate`, `useModalScope`) plus `Reveal`. `shared/assets` holds the Pale Blue Dot photo and a solid vector trace of the signature (`signature-vector.ts`), both used only by the Open Graph card, which is drawn as SVG.

Homepage-only tokens go in `src/app/styles/globals.css`: the brand marks' colors (`--tencent`, `--dify`), the embed surface, the story ring (`--story-ring-*`), the note bubble's face (`note-face`), the story progress keyframes `home-column`, which sets the blog's header menu and footer to the homepage's column, and `home-chrome`, which fades the menu button in after the intro. Components use them through Tailwind (`bg-tencent`).
