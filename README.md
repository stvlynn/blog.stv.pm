# stv.pm

Steven Lynn’s personal site. The homepage is at <https://stv.pm/> and the blog at <https://stv.pm/blog/>. Astro builds both from one workspace and deploys them to one Cloudflare Worker.

- [Astro application](apps/blog)
- [Homepage components and photo snapshot](apps/home)
- [Blog content](content)
- [Project documentation](docs/README.md)

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm test:build
```

[Deployment](docs/operations/deployment.md) · [Domain migration](docs/operations/site-migration.md)
