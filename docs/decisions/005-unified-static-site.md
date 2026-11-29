# 005: One Astro site at stv.pm

## Decision

Astro owns the homepage and blog and produces one static Cloudflare Worker deployment. The homepage retains its React and Motion components as a package. It reads the Astro posts collection and a checked-in photo snapshot. The blog retains its locale paths under `/blog/`, with permanent redirects from its former hostname.

This supersedes the independent app deployments in [004](004-monorepo.md) and the Next.js runtime in [003](003-home-nextjs-single-page.md). The workspace, shared CSS and content layout continue to apply.

## Consequences

A published article and the homepage link to it are deployed together. Homepage and blog share a release and rollback. Updating the photo snapshot is independent of publishing articles. The old hostname continues to require Cloudflare DNS and a redirect rule. See the [migration runbook](../operations/site-migration.md).
