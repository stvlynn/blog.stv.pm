# Documentation

This directory is the single source of truth for how both sites are built, organized, and evolved by agents.

## Domain map

- [`project/`](project/README.md) — what the two sites are, how the repository is laid out, and each site's architecture (`blog.md`, `home.md`).
- [`frontend/`](frontend/README.md) — Feature-Sliced Design (FSD) conventions, the shared design system, each app's structure, and the blog's markdown dialect.
- [`backend/`](backend/README.md) — Domain-Driven Design (DDD) layered conventions, used by the homepage's backend (`apps/home/backend`).
- [`operations/`](operations/README.md) — local development, CI, and deployment of both Workers.
- [`quality/`](quality/README.md) — testing strategy, code-review expectations, and Agent Skills.
- [`decisions/`](decisions/README.md) — architecture decision records (ADRs).

## How to use this documentation

1. If you are new to the project, read [`project/README.md`](project/README.md) and [`project/architecture.md`](project/architecture.md) first, then the site you are changing: [`project/blog.md`](project/blog.md) or [`project/home.md`](project/home.md).
2. Before writing frontend code, read [`frontend/README.md`](frontend/README.md); before touching styles, [`frontend/design-system.md`](frontend/design-system.md).
3. Before writing backend code, read [`backend/README.md`](backend/README.md).
4. Before changing deployment, build, or operational behavior, read [`operations/README.md`](operations/README.md).
5. If you change behavior, architecture, or conventions, update the relevant doc in the same change set.
