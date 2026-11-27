.PHONY: install dev build preview check normalize help

install: ## Install frontend dependencies
	@pnpm --dir frontend install

dev: ## Start the dev server on http://localhost:4321
	@./scripts/dev.sh

build: ## Build the static site into frontend/dist
	@pnpm build

preview: ## Serve the built site
	@pnpm preview

check: ## Type-check Astro, TypeScript and content schemas
	@pnpm check

normalize: ## Convert Notion markup left in content/ to the blog's markdown
	@pnpm normalize

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-12s %s\n", $$1, $$2}'
