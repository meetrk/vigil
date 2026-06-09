import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  transpilePackages: ['@vigil/db', '@vigil/api', '@vigil/types'],
  outputFileTracingRoot: path.join(__dirname, '../..'),
}

export default nextConfig
