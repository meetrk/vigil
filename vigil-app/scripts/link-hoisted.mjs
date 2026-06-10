#!/usr/bin/env node
// Make hoisted workspace packages physically present under apps/web/node_modules
// so Vercel's @vercel/next builder can resolve them.
//
// Background: on Vercel, the builder generates a noop.js inside apps/web/ and
// runs `require('next/dist/...')` from it. With npm workspaces, `next` is
// hoisted to vigil-app/node_modules, and Vercel's resolution from that noop.js
// doesn't reliably walk up — neither `outputFileTracingRoot`,
// `outputFileTracingIncludes`, `output: 'standalone'`, nor symlinks fixed it.
// So we just hard-link or copy the real package tree into the app's
// node_modules. Hard links cost nothing on the same filesystem; on systems
// that don't allow hardlinks we fall back to a recursive copy.

import { existsSync, mkdirSync, lstatSync, rmSync, cpSync } from 'node:fs'
import { join, dirname } from 'node:path'

const repoRoot = process.cwd() // run from vigil-app/
const targetNodeModules = join(repoRoot, 'apps', 'web', 'node_modules')
const sourceNodeModules = join(repoRoot, 'node_modules')

// Runtime deps that any of our function bundles need to resolve from
// apps/web. Listed explicitly so we don't drag the entire workspace
// node_modules into apps/web.
const PACKAGES = [
  'next',
  'react',
  'react-dom',
  '@vercel/blob',
  '@neondatabase/serverless',
  '@ai-sdk/anthropic',
  '@ai-sdk/react',
  '@openrouter/ai-sdk-provider',
  'ai',
  'jsqr',
  'drizzle-orm',
  'zod',
]

mkdirSync(targetNodeModules, { recursive: true })

let copied = 0
let skipped = 0
for (const pkg of PACKAGES) {
  const src = join(sourceNodeModules, pkg)
  const dst = join(targetNodeModules, pkg)
  if (!existsSync(src)) {
    console.log(`[link-hoisted] skip ${pkg} (not at workspace root)`)
    skipped++
    continue
  }
  mkdirSync(dirname(dst), { recursive: true })
  // Remove any pre-existing entry so cpSync starts clean
  try {
    lstatSync(dst)
    rmSync(dst, { recursive: true, force: true })
  } catch {
    // not present, fine
  }
  // dereference + recursive copy. cpSync follows symlinks at the source
  // (so any internal symlinks in @vercel/blob etc. are resolved to real
  // files) and writes a real tree at the destination.
  cpSync(src, dst, { recursive: true, dereference: true, errorOnExist: false })
  console.log(`[link-hoisted] copied ${pkg}`)
  copied++
}

console.log(`[link-hoisted] done — ${copied} packages materialised, ${skipped} skipped`)
