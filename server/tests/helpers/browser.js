import { database } from './db.js'
const db = await database()
process.env.PORT = '4188'
await import('../../src/server.js')
process.once('SIGTERM', async () => {
  await db.stop()
  process.exit()
})
