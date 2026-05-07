import { sql } from 'drizzle-orm'
import Elysia from 'elysia'
import { db } from '@/database/client'

export const healthRoutes = new Elysia()
  .get('/health', () => ({ status: 'ok' }))
  .get('/health/ready', async ({ set }) => {
    try {
      await db.execute(sql`SELECT 1`)
      return { status: 'ready' }
    } catch {
      set.status = 503
      return { status: 'not_ready' }
    }
  })
