# Testing

## Current gates

`make check` (`pnpm check`) runs both apps' checks; CI runs them per app on pushes and pull requests to `main`.

### Blog (`apps/blog`)

The blog has no unit or end-to-end tests yet. Every change must pass:

- `astro check` — TypeScript, Astro components, and content frontmatter against the collection schemas.
- `make build-blog` — renders every page in both locales; a broken directive, missing asset or unknown topic fails the build.

Pure functions in `entities/` (`readingMinutes`, `monthlyCounts`, `neighbours`) and the markdown plugins are the first candidates for unit tests.

### Homepage (`apps/home`)

- Runner: Vitest (`pnpm --filter @stv/home test`), config in `apps/home/vitest.config.ts`. Tests sit next to the code as `*.test.ts`.
- Covered: the `getHome` use case (ordering, limits, failure), the blog content adapter (frontmatter mapping, drafts, contract violations), the post links and dates per language, the Unsplash mapper (contract violations raise `UpstreamError`), environment configuration, the photo URL helpers, text splitting and the i18n dictionaries' keys.
- Adapters are tested by stubbing `fetch`; no test talks to the network.
- ESLint enforces FSD and DDD import boundaries; Prettier checks formatting (CI only, or `pnpm --filter @stv/home format:check`).

### UI

A change to either site, or to `packages/design`, needs a look in the browser at desktop and phone widths, in light and dark themes. A change to `packages/design` affects both sites: check both. The homepage is checked by building it against a local Unsplash stub (see [`../operations/local-dev.md`](../operations/local-dev.md#homepage-environment-variables)).

## Test pyramid

1. **Unit tests** — fast, isolated tests for domain logic and pure functions.
2. **Integration tests** — verify repositories, external-service clients, and API endpoints against real or test doubles.
3. **End-to-end tests** — verify critical user journeys through the full stack.

## Unit tests

- Place unit tests next to the source file or in a `__tests__` directory.
- Test domain invariants and edge cases thoroughly.
- Do not test framework code.

## Integration tests

- Use a test database or in-memory equivalent.
- Reset state between tests.
- Test the boundary between layers (e.g., repository mapping).

## End-to-end tests

- Cover the most important user journeys only.
- Keep them stable and fast enough to run in CI.
- Use deterministic test data.

## Test data

- Use factories, not fixtures, for test data.
- Avoid shared mutable state between tests.

## Naming

- Test descriptions should read like specifications: `it('rejects a negative amount')`.
- Group tests by behavior, not by method name.

## Coverage

- Aim for high coverage of domain and application layers.
- Do not chase 100% coverage at the expense of meaningful tests.
