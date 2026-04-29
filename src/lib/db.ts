/**
 * Singleton PostgreSQL connection pool.
 * Used only by server-side API routes — never imported in client components.
 */
import { Pool } from 'pg';

const globalForPg = globalThis as typeof globalThis & { _pgPool?: Pool };

export const db: Pool =
  globalForPg._pgPool ??
  (globalForPg._pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
  }));
