import mongoose from 'mongoose'
import { database } from './db.js'

const db = await database()
process.env.PORT = '4188'
process.env.HOST = '127.0.0.1'
const { shutdown } = await import('../../src/server.js')
let stopping = false
async function close() {
  if (stopping) return
  stopping = true
  try {
    await shutdown()
    await mongoose.disconnect()
  } finally {
    await db.stop()
  }
}
process.on('SIGTERM', close)
process.on('SIGINT', close)
