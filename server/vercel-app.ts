import { createApp } from './app.js'
import { createAdminRouter } from './admin.js'
import { createPostgresRepository } from './db.js'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is required for the Vercel API')
}

const repository = createPostgresRepository(connectionString)
export const vercelApp = createApp(repository)
vercelApp.use('/api/admin', createAdminRouter(repository))
