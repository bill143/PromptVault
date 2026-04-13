import { Pool, neonConfig } from '@neondatabase/serverless'

// Use Neon's Pool which supports standard pg API: pool.query(text, [params])
// This is more reliable for parameterized queries than the tagged template approach
let _pool: Pool | null = null

function getPool(): Pool {
  if (!_pool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) throw new Error('DATABASE_URL environment variable is not set')
    _pool = new Pool({ connectionString })
  }
  return _pool
}

// Standard parameterized query - safe from SQL injection
export async function query<T = any>(sqlText: string, params: any[] = []): Promise<T[]> {
  const pool = getPool()
  const result = await pool.query(sqlText, params)
  return result.rows as T[]
}

// Single row helper
export async function queryOne<T = any>(sqlText: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(sqlText, params)
  return rows[0] ?? null
}
