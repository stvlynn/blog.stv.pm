.PHONY: install dev build preview check normalize help

install: ## Install workspace dependencies
	@pnpm install

dev: install ## Install dependencies and restart the site on http://localhost:4321
	@pnpm --filter @stv/blog exec astro dev stop
	@pnpm dev

build: ## Build the static site in apps/blog/dist
	@pnpm build

preview: ## Serve the built site with Wrangler
	@pnpm preview

check: ## Run Astro checks and homepage typecheck, lint and tests
	@pnpm check

normalize: ## Convert Notion markup left in content/ to the blog's markdown
	@pnpm normalize

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-12s %s\n", $$1, $$2}'
