# Operations

- [Local development](local-dev.md)
- [Cloudflare deployment](deployment.md)
- [Domain migration and retirement](site-migration.md)
- [Notion export](notion-export.md)

Use Node.js 24 and pnpm 9. Run `pnpm dev` for the homepage and blog together, `pnpm check` to check both codebases, `pnpm build` to generate `apps/blog/dist`, and `pnpm test:build` to validate the output. Wrangler serves the built files with `pnpm preview`. The photo refresh is the only operation that needs an Unsplash key. The scheduled `Expire moments` workflow closes the homepage's expired notes and stories every hour with the workflow's own token ([notes and stories](../project/home.md#notes-and-stories)).
