# Deployment

## Target

- GitHub Pages, deployed by GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main`, or manually with *Run workflow*.
- Custom domain `blog.stv.pm` from `frontend/public/CNAME`.

## One-time repository setup

1. *Settings → Pages → Build and deployment → Source*: **GitHub Actions**.
2. *Settings → Pages → Custom domain*: `blog.stv.pm`, then enable *Enforce HTTPS* once the certificate is issued.
3. DNS: a `CNAME` record from `blog.stv.pm` to `stvlynn.github.io`.

## Pipeline

| Workflow | Trigger | Steps |
| --- | --- | --- |
| `ci.yml` | pull request to `main` | install, `astro check`, build |
| `deploy.yml` | push to `main`, manual | install, `astro check`, build, upload `frontend/dist`, deploy to Pages |

Both restore `frontend/node_modules/.astro` so unchanged images are not optimized again.

## Rollback

Revert the offending commit on `main`; the deploy workflow publishes the previous state. A previous run can also be re-run from the Actions tab.
