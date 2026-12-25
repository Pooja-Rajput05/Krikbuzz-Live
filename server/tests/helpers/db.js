import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { randomBytes } from 'node:crypto'

export async function database() {
  const db = await MongoMemoryReplSet.create({
    binary: { version: '8.0.12' }, replSet: { count: 1, storageEngine: 'wiredTiger', spawn: { detached: process.platform !== 'win32' } }
  })
  process.env.MONGODB_URI = db.getUri('test')
  process.env.JWT_SECRET = randomBytes(32).toString('hex')
  delete process.env.GEMINI_API_KEY
  return db
}
