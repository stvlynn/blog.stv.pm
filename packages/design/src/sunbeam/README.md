# Sunbeam

Vendored from [AstraFoundry/design](https://github.com/AstraFoundry/design) (`packages/web`), MIT License — see `LICENSE`.

| File | Source | Local changes |
| --- | --- | --- |
| `theme.css` | `tokens/theme.css` | removed the `@source` line that scanned the package's components; `--color-brand` reads `--primary` |
| `material.css` | `tokens/material.css` | the primary face's comment names no color |
| `base.css` | `tokens/base.css` | `::selection` uses `--accent` and `--foreground` |
| `cjk.css` | `fonts/cjk.css` | none |

The sites do not use Sunbeam's colors. `tokens/sunbeam.css` is replaced by `../navy-ink.css`, which gives the same token names Navy Ink values. Sunbeam's motion durations live in `../foundation.css`.

Additions live in `../navy-ink.css` and `../foundation.css` (shared) or in each app's own styles, never in these files.
