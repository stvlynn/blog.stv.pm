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

The homepage package keeps its FSD layers in `frontend/src/`:

| FSD layer | Path | Contents |
|-----------|------|----------|
| `app` | `src/app/` | Public React entry, `ThemeProvider` and homepage styles |
| `pages` | `src/pages/` | `home` |
| `widgets` | `src/widgets/` | `intro`, `work`, `photo-wall`, `coffee-chat`, `elsewhere`, `sign-off`, `site-header`, `site-footer` |
| `features` | `src/features/` | `toggle-theme`, `switch-language` |
| `entities` | `src/entities/` | `photo` |
| `shared` | `src/shared/` | `assets`, `config`, `i18n`, `lib`, `ui/{motion,brand,section}` |

The Astro homepage route resolves the locale, metadata and posts and hydrates the public `@stv/home` component. Widgets and features take the locale and get their strings from `getCopy(locale)`.

Path aliases: `@/app`, `@/pages/*`, `@/widgets/*`, `@/features/*`, `@/entities/*`, `@/shared/*`, and `@backend/*` for `backend/src/*`. ESLint (`apps/home/eslint.config.mjs`) rejects upward imports and imports of slice internals.

`shared/ui/motion` holds components adapted from [beUI](https://beui.dev) (`SharedLayoutBg`, `TextReveal`, `ImageViewer`, `IconSwap`, `useViewTransitionTheme`) plus `Reveal`, `ScrollDrawer` and `Magnetic`. `shared/assets` holds the Pale Blue Dot photo, the original signature image (shown in the sign-off) and a solid vector trace of the signature (`signature-vector.ts`, used only by the Open Graph card, which is drawn as SVG).

Homepage-only tokens go in `src/app/styles/globals.css`: the colors of its artwork and brand marks (`--photo-night`, `--tencent` …), the heart-glow behind `Magnetic` controls, the cursor and the theme transition. Components use them through Tailwind (`bg-photo-night`, `bg-heart-glow`).
