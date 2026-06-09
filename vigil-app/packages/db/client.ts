import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

const url = process.env.DATABASE_URL

/** True when a real database is configured. When false, API routes return demo-safe responses. */
export const isDbConfigured = Boolean(url)

// In demo mode (no DATABASE_URL) `db` is null — routes must guard with `isDbConfigured`
// before touching it. Typed as non-null for ergonomics inside guarded routes.
const _db = url ? drizzle(neon(url), { schema }) : null
export const db = _db as NonNullable<typeof _db>
