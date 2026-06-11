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

import { existsSync, mkdirSync, lstatSync, rmSync, cpSync, symlinkSync } from 'node:fs'
import { join, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

// Resolve paths from the script's own location so this works whether it's
// invoked from `vigil-app/` (Vercel installCommand) or `vigil-app/apps/web/`
// (npm prebuild lifecycle).
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const repoRoot = join(__dirname, '..') // scripts/ -> vigil-app/
const targetNodeModules = join(repoRoot, 'apps', 'web', 'node_modules')
const sourceNodeModules = join(repoRoot, 'node_modules')

console.log(`[link-hoisted] repoRoot=${repoRoot}`)
console.log(`[link-hoisted] target=${targetNodeModules}`)
console.log(`[link-hoisted] source=${sourceNodeModules}`)

// Packages to MOVE from the workspace's hoisted node_modules into
// apps/web/node_modules so Vercel's @vercel/next builder can resolve
// them from the auto-generated apps/web/noop.js. Each package is copied
// to apps/web, then the workspace-root copy is replaced with a symlink
// back — leaving exactly one set of files (so React/Next singleton
// invariants and TypeScript type identity are preserved) while making
// the package physically present under apps/web/node_modules.
const PACKAGES = [
  'next',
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

  // Replace the workspace-root copy with a symlink to the apps/web one
  // so there's only a single set of files. This keeps React/Next
  // singleton invariants intact and stops TypeScript from seeing two
  // copies of the same type with separate private fields.
  rmSync(src, { recursive: true, force: true })
  const relTarget = relative(dirname(src), dst)
  symlinkSync(relTarget, src, 'dir')

  console.log(`[link-hoisted] moved ${pkg} -> apps/web/node_modules/${pkg} (root symlinked back)`)
  copied++
}

console.log(`[link-hoisted] done — ${copied} packages materialised, ${skipped} skipped`)
