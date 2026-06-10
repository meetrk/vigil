import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  transpilePackages: ['@vigil/db', '@vigil/api', '@vigil/types'],
  // Trace files from the monorepo root so workspace-hoisted node_modules
  // are picked up by the Vercel function bundler.
  outputFileTracingRoot: path.join(__dirname, '../..'),
  // Produce a self-contained server bundle in .next/standalone/ so Vercel's
  // lambda packager doesn't need to resolve `next` against the workspace-
  // hoisted node_modules tree. Without this, npm-workspace deploys hit
  // "Cannot find module 'next/dist/compiled/next-server/server.runtime.prod.js'"
  // from the auto-generated noop.js Vercel writes inside apps/web/.
  output: 'standalone',
}

export default nextConfig
