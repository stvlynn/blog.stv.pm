# 004: One repository for both sites, with a shared design package

## Status

Accepted

## Context

stv.pm (Next.js, `stvlynn/stv.pm`) and blog.stv.pm (Astro, this repository) were meant to read as one site but had drifted: different palettes, different type, two copies of the agent guide, skills and conventions, and no way for a design change to reach both. The blog had just moved to Navy Ink ([ADR 002](002-navy-ink-palette.md)), which left the two palettes as copies of each other.

## Decision

- This repository holds both sites as a pnpm workspace: `apps/blog` (the Astro site that was `frontend/`) and `apps/home` (stv.pm, imported with its history rewritten into `apps/home/`). The repository will be renamed; nothing in it depends on its name except the giscus settings (`apps/blog/src/shared/config/site.ts`).
- `packages/design` (`@stv/design`) holds everything both sites share: the Navy Ink colors, the vendored Sunbeam theme, materials and font stacks, the fonts (Fraunces, IBM Plex Sans, JetBrains Mono), and a foundation of radii, motion, typographic defaults and control utilities. It is plain CSS, so each framework's Tailwind consumes it directly.
- The homepage takes the blog's type and chrome: the name in the shared display face, the controls in the same raised capsule as the blog's header. It keeps its own flourishes (cursor, `Magnetic`, theme reveal, the Pale Blue Dot).
- `content/` stays at the root. Both frameworks stay: the homepage's motion is React (beUI, Motion), the blog's markdown pipeline is Astro's.
- One lockfile, one CI workflow with a job per app, one set of docs and skills. Each app deploys as its own Worker, from its own root directory, with build watch paths.

## Consequences

- A design change lands on both sites in one commit, and needs a check of both.
- Shared code is limited to CSS: the header capsule is one utility, but its markup exists once in Astro and once in React.
- The stv.pm repository is no longer the source. Its Worker (`stv-pm`) must be reconnected to this repository in Workers Builds; the old repository can then be archived.
- The homepage's tooling (ESLint boundaries, Prettier, Vitest) stays scoped to `apps/home`; the blog keeps `astro check` and its own code style.

## Alternatives considered

- **Host the monorepo in stv.pm** — this repository has the larger history, the content and the giscus Discussions, which would have had to move.
- **Move the homepage to Astro** — one framework would let the chrome be shared as components, but the homepage's motion is built on React and Motion; it can still be done later without changing the layout above.
- **Turborepo** — two apps and a CSS-only package do not need task caching or a pipeline; pnpm's `--filter` is enough.

## References

- [`../project/architecture.md`](../project/architecture.md)
- [`../frontend/design-system.md`](../frontend/design-system.md)
- [`../operations/deployment.md`](../operations/deployment.md)
