import 'dotenv/config'
import { createApp } from './app.js'
import { createPostgresRepository } from './db.js'

const port = Number(process.env.PORT ?? 3001)
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is required to start the API')
}

createApp(createPostgresRepository(connectionString)).listen(port, () => {
  console.log(`CRRU ROV API listening on http://localhost:${port}`)
})
