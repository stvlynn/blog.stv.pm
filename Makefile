.PHONY: install dev dev-blog dev-home build build-blog build-home preview check normalize help

install: ## Install workspace dependencies
	@pnpm install

dev: dev-blog ## Same as dev-blog

dev-blog: ## Blog dev server on http://localhost:4321
	@./apps/blog/scripts/dev.sh

dev-home: ## Homepage dev server on http://localhost:3000 (needs UNSPLASH_ACCESS_KEY)
	@pnpm dev:home

build: build-blog build-home ## Build both sites

build-blog: ## Static blog in apps/blog/dist
	@pnpm build:blog

build-home: ## Static homepage in apps/home/frontend/out (needs UNSPLASH_ACCESS_KEY)
	@pnpm build:home

preview: ## Serve the built blog
	@pnpm --filter @stv/blog preview

check: ## Blog: astro check. Homepage: typecheck, lint, test
	@pnpm check

normalize: ## Convert Notion markup left in content/ to the blog's markdown
	@pnpm normalize

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-12s %s\n", $$1, $$2}'
