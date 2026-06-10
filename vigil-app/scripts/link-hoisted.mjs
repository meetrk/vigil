#!/usr/bin/env node
// Make hoisted workspace packages visible to Vercel's @vercel/next builder.
//
// On Vercel, the builder generates a noop.js inside apps/web/ and calls
// `require('next/dist/...')` from there. With npm workspaces, `next` is
// hoisted to the workspace root's node_modules, but Vercel's bundler does
// not walk the parent dirs when resolving — it fails with
// "Cannot find module 'next/dist/compiled/next-server/server.runtime.prod.js'".
//
// Symlinking the packages it needs into apps/web/node_modules fixes the
// resolution without breaking the workspace install. We also link the
// runtime deps it transitively needs so the trace can follow imports.

import { existsSync, mkdirSync, symlinkSync, lstatSync, unlinkSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'

const repoRoot = process.cwd() // run from vigil-app/
const targetNodeModules = join(repoRoot, 'apps', 'web', 'node_modules')
const sourceNodeModules = join(repoRoot, 'node_modules')

const PACKAGES = [
  'next',
  'react',
  'react-dom',
  '@vercel/blob',
  '@ai-sdk/anthropic',
  '@ai-sdk/react',
  '@openrouter/ai-sdk-provider',
  'ai',
  'jsqr',
]

mkdirSync(targetNodeModules, { recursive: true })

for (const pkg of PACKAGES) {
  const src = join(sourceNodeModules, pkg)
  const dst = join(targetNodeModules, pkg)
  if (!existsSync(src)) {
    console.log(`[link-hoisted] skip ${pkg} (not at workspace root)`)
    continue
  }
  // Ensure parent (e.g. @scope) dir exists for scoped packages
  mkdirSync(dirname(dst), { recursive: true })
  // Remove existing entry (symlink or dir) before recreating
  try {
    const st = lstatSync(dst)
    if (st.isSymbolicLink() || st.isFile() || st.isDirectory()) unlinkSync(dst)
  } catch {
    // not present, fine
  }
  // Use a relative link so it survives moves and works on Vercel build env
  const relTarget = relative(dirname(dst), src)
  symlinkSync(relTarget, dst, 'dir')
  console.log(`[link-hoisted] linked ${pkg} -> ${relTarget}`)
}
