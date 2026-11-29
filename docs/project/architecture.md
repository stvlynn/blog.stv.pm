# Architecture

> How the repository is laid out and how its parts depend on each other. Each site's own architecture is in [`blog.md`](blog.md) and [`home.md`](home.md).

## Layout

```text
.
├── apps/
│   ├── blog/        @stv/blog  Astro site for blog.stv.pm (FSD in src/)
│   └── home/        @stv/home  Next.js site for stv.pm (FSD in frontend/src/, DDD in backend/src/)
├── packages/
│   └── design/      @stv/design  colors, type, materials, motion, shared utilities
├── content/         the blog's posts and pages (markdown, covers, embedded HTML)
├── docs/            this documentation, for both sites
├── .claude/skills/  Agent Skills (also at .agents/skills/)
├── package.json     root scripts: dev:*, build:*, deploy:*, check
└── pnpm-workspace.yaml
```

`content/` sits at the root because it is the repository's writing, not code: the blog reads it from `../../content`, and the writing skills (`blog-writing`, `blog-figures`) work on it directly.

## Dependencies

```text
apps/home ──┐
            ├──► packages/design ──► @fontsource-variable/{fraunces,ibm-plex-sans,jetbrains-mono}
apps/blog ──┘
apps/blog ──► content/            (posts and pages, rendered)
apps/home ──► content/posts/      (frontmatter only, for the latest posts)
```

- Apps depend on `@stv/design` through `workspace:*`. They never import each other.
- `@stv/design` is CSS only. It has no build step and no dependency on either framework; Tailwind in each app resolves its `@import`s.
- An app adds tokens of its own on top of the package (the blog's layout and figure kit, the homepage's artwork colors and cursor), never in it. A token or utility both apps need moves into the package.

## Build and deploy

Each app builds to static files and deploys as its own Cloudflare Worker, from the workspace root:

| | Homepage | Blog |
| --- | --- | --- |
| Build | `pnpm build:home` → `apps/home/frontend/out` | `pnpm build:blog` → `apps/blog/dist` |
| Deploy | `pnpm deploy:home` (`wrangler deploy`, `apps/home/wrangler.jsonc`) | `pnpm deploy:blog` (`cf deploy dist`, `apps/blog/cloudflare.config.ts`) |
| Needs | `UNSPLASH_ACCESS_KEY`, network to the Unsplash API, `content/posts/` | `content/` |
| Rebuilds on changes to | `apps/home/`, `content/posts/`, `packages/` | `apps/blog/`, `content/`, `packages/` |

Details, including the Workers Builds settings, are in [`operations/deployment.md`](../operations/deployment.md).

## Quality gates

`pnpm check` runs the blog's `astro check` and the homepage's typecheck, lint and tests. CI (`.github/workflows/ci.yml`) has one job per app: the blog job also builds the site; the homepage job also checks formatting. The homepage is not built in CI, because its build needs the Unsplash key.
