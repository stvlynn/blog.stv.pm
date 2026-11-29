# Frontend structure

Both apps follow FSD; they keep their layers in different places because their frameworks own different folders. Styling for both is in [`design-system.md`](design-system.md).

## Blog (`apps/blog`)

Path aliases (`tsconfig.json`): `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`.

```text
apps/blog/src/
  app/                    Astro srcDir: routing entry, layout, styles, content config
    pages/                route files (see docs/project/blog.md)
    layouts/Document.astro
    markdown/             remark/rehype plugins for the markdown dialect
    integrations/         post-assets: serves and copies embedded HTML and video
    styles/               global.css (imports @stv/design), tokens.css, tokens.ts, prose.css, figures.css, transitions.css
  pages/<screen>/         FSD pages
  widgets/<block>/
  features/<scenario>/
  entities/{post,topic,info-page}/
  shared/{config,i18n,lib,ui}/
```

- Blog-only tokens and utilities go in `app/styles/tokens.css`: the page column and measure, the header's size, the figure kit's tokens, Shiki's colors.
- Components that `@apply` utilities (`material-*`, `capsule`, `pressable` …) start their `<style>` with `@reference` to `app/styles/global.css`.
- Astro bundles each component `<script>` once. With the client router, initialise with `onPageLoad()` from `shared/lib` and return a cleanup function.

## Homepage (`apps/home`)

Next.js owns `frontend/app/` for routing, so the FSD layers live in `frontend/src/`:

| FSD layer | Path | Contents |
|-----------|------|----------|
| `app` | `src/app/` | `RootLayout`, `ThemeProvider`, `globals.css` (imports `@stv/design`), `metadata`, Open Graph image |
| `pages` | `src/pages/` | `home` |
| `widgets` | `src/widgets/` | `intro`, `work`, `photo-wall`, `coffee-chat`, `elsewhere`, `sign-off`, `site-header`, `site-footer` |
| `features` | `src/features/` | `toggle-theme`, `switch-language` |
| `entities` | `src/entities/` | `photo` |
| `shared` | `src/shared/` | `assets`, `config`, `i18n`, `lib`, `ui/{motion,brand,section}` |

`frontend/app/[[...locale]]/layout.tsx` and `page.tsx` stay thin: they resolve the locale from the route params, import from `@/app` and `@/pages/home`, and `page.tsx` is the only frontend file that calls the backend. Every widget and feature takes the `locale` and reads its strings with `getCopy(locale)`. The empty `frontend/pages/` folder stops Next.js from treating `src/pages/` as the Pages Router.

Path aliases: `@/app`, `@/pages/*`, `@/widgets/*`, `@/features/*`, `@/entities/*`, `@/shared/*`, and `@backend/*` for `backend/src/*`. ESLint (`apps/home/eslint.config.mjs`) rejects upward imports and imports of slice internals.

`shared/ui/motion` holds components adapted from [beUI](https://beui.dev) (`SharedLayoutBg`, `TextReveal`, `ImageViewer`, `IconSwap`, `useViewTransitionTheme`) plus `Reveal`, `ScrollDrawer` and `Magnetic`. `shared/assets` holds the Pale Blue Dot photo, the original signature image (shown in the sign-off) and a solid vector trace of the signature (`signature-vector.ts`, used only by the Open Graph card, which is drawn as SVG).

Homepage-only tokens go in `src/app/styles/globals.css`: the colors of its artwork and brand marks (`--photo-night`, `--tencent` …), the heart-glow behind `Magnetic` controls, the cursor and the theme transition. Components use them through Tailwind (`bg-photo-night`, `bg-heart-glow`).
