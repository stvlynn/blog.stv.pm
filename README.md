# blog.stv.pm

Steven Lynn's blog — markdown in Git, built with Astro, served from a Cloudflare Worker at <https://blog.stv.pm>.

- `content/` — posts (`posts/<slug>/index.md` with their images, covers and HTML demos) and standalone pages.
- `frontend/` — the Astro site, organised with Feature-Sliced Design, styled with Sunbeam's structure and the Navy Ink palette that stv.pm uses.
- `scripts/notion/` — the one-off Notion export helpers.

```sh
make install
make dev      # http://localhost:4321
make check
make build
```

Writing a post: [`docs/frontend/markdown.md`](docs/frontend/markdown.md). Everything else: [`docs/`](docs/README.md).

Agents start with [`AGENTS.md`](AGENTS.md).

The Sunbeam tokens in `frontend/src/app/styles/sunbeam/` are © AstraFoundry, MIT License.
