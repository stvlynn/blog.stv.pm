# Frontend structure

The Astro app lives in `frontend/`. Path aliases (`tsconfig.json`): `@app`, `@pages`, `@widgets`, `@features`, `@entities`, `@shared`.

```text
frontend/src/
  app/                    Astro srcDir: routing entry, layout, styles, content config
    pages/                route files (see docs/project/architecture.md)
    layouts/Document.astro
    markdown/             remark/rehype plugins for the markdown dialect
    integrations/         post-assets: serves and copies embedded HTML and video
    styles/               global.css, tokens.css, prose.css, figures.css, transitions.css, sunbeam/ (vendored)
  pages/<screen>/         FSD pages
  widgets/<block>/
  features/<scenario>/
  entities/{post,topic,info-page}/
  shared/{config,i18n,lib,ui}/
```

## Styling

- Tokens: `app/styles/sunbeam/` is vendored from AstraFoundry/design and is not edited; site additions go in `app/styles/tokens.css`.
- Materials: page chrome is flat; anything that floats (cards, panels, dialogs, embed bezels) is raised (`material-panel`, `data-material="raised"`). The one primary action uses `material-face-primary`.
- Radii are concentric: `--radius-panel` (28px) outside, `--radius-panel-inner` inside a `--panel-inset` (8px) bezel.
- Components that `@apply` Sunbeam utilities start their `<style>` with `@reference` to `app/styles/global.css`.
- Never write `dark:`; colors come from Sunbeam's semantic variables.

## Client scripts

Astro bundles each component `<script>` once. With the client router, initialise with `onPageLoad()` from `shared/lib` and return a cleanup function.
