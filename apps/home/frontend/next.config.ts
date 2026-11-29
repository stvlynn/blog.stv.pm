import path from 'node:path'
import type { NextConfig } from 'next'

const workspaceRoot = path.resolve(import.meta.dirname, '../../..')

const nextConfig: NextConfig = {
  // The Next.js project lives in `apps/home/frontend/`, server code imports
  // the DDD backend from `../backend/src`, and pnpm keeps dependencies and the
  // shared design package at the workspace root. Both bundlers and output
  // tracing need that root to see those files.
  turbopack: { root: workspaceRoot },
  outputFileTracingRoot: workspaceRoot,
  output: 'export',
  images: { unoptimized: true },
  // The root layout lives under `[[...locale]]`, so the 404 brings its own.
  experimental: { globalNotFound: true },
  reactStrictMode: true,
  poweredByHeader: false
}

export default nextConfig
