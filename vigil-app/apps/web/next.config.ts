import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  transpilePackages: ['@vigil/db', '@vigil/api', '@vigil/types'],
  // Trace files from the monorepo root so workspace-hoisted node_modules
  // are picked up by the Vercel function bundler.
  outputFileTracingRoot: path.join(__dirname, '../..'),
  // Belt-and-braces: explicitly include the next runtime in the trace.
  // Vercel's @vercel/next builder generates a noop.js inside apps/web/ and
  // traces from there. With workspace hoisting it occasionally fails to
  // walk up to /vercel/path0/node_modules — listing the file by glob here
  // forces it into every function bundle. Cheap insurance against the
  // "Cannot find module 'next/dist/compiled/next-server/server.runtime.prod.js'"
  // error that happens during lambda packaging.
  outputFileTracingIncludes: {
    '*': [
      '../../node_modules/next/dist/compiled/next-server/**/*',
    ],
  },
}

export default nextConfig
