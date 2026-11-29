# 002: Navy Ink colors on Sunbeam's structure

## Status

Accepted

## Context

stv.pm and the blog are moving into one monorepo with one design. stv.pm uses the Navy Ink palette (cool ink and a cornflower accent). The blog used Sunbeam's warm ink and amber. The first step is for the blog to use Navy Ink's colors.

Sunbeam supplies more than colors: materials, concentric radii, motion curves, CJK type and the Tailwind mapping. Components read Sunbeam's token names (`--foreground`, `--primary`, `--raised-face-from`, `--substrate` …). Navy Ink defines far fewer tokens.

## Decision

- Keep Sunbeam's theme, material, base and CJK styles. Replace its color file (`tokens/sunbeam.css`) with `frontend/src/app/styles/navy-ink.css`, which gives the same token names Navy Ink values.
- Map by role: Navy Ink's `foreground`, `muted-foreground`, `subtle-foreground` (→ `faint`), `border`, `brand` (→ `primary`, `ring`) and `brand-muted` (→ `accent`) keep their Navy Ink values in both themes.
- Tokens Navy Ink has no counterpart for (materials, substrate, canvas) keep Sunbeam's OKLCH lightness and take the Navy Ink ink scale's hue and chroma at that lightness. Shadows keep Sunbeam's shape, keyed off Navy Ink's ink-900.
- Add `corn-600` (OKLCH 0.5 0.152 259) for accent text on washes and white cards, where `corn-500` falls below 4.5:1.
- Write the values in sRGB hex and `rgb()`, because the Open Graph renderer (`tokens.ts`) and Mermaid parse them and read neither OKLCH nor `color-mix()`.
- The signature heart uses stv.pm's pink (`#fba1a1`).

## Consequences

- Both sites read as one palette; the blog keeps its materials and motion.
- At first the OKLCH source lived in stv.pm and the blog held a hex copy. Since [ADR 004](004-monorepo.md) both sites import the one hex file in `packages/design`, and stv.pm's OKLCH copy is gone.
- Navy Ink's `muted-foreground` (ink-500) is 4.0:1 on the page background, lower than Sunbeam's. The blog uses it for summaries and metadata, as stv.pm does.
- Unchanged: the blog's favicon (Sunbeam's yellow sun), the categorical figure tints (`fig-tint-1`…`5`) and the status colors (`success`, `danger`, `info`).

## Alternatives considered

- **Override Sunbeam's colors after importing `sunbeam.css`** — leaves a full set of dead values that still look authoritative.
- **Move stv.pm to Sunbeam instead** — not chosen; Navy Ink is the palette to keep.

## References

- `packages/design/src/navy-ink.css` (first `frontend/src/app/styles/navy-ink.css`)
- `packages/design/src/sunbeam/README.md` — local changes to the vendored files
