import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['@vigil/db', '@vigil/api', '@vigil/types'],
}

export default nextConfig
