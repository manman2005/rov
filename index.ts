import { createApp } from './server/app.js'
import { createPostgresRepository } from './server/db.js'

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is required for the Vercel API')
}

export default createApp(createPostgresRepository(connectionString))
