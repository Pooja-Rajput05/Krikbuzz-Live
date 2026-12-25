import { after, beforeEach } from 'node:test'
import mongoose from 'mongoose'
import { database } from './db.js'
const db = await database()
after(async () => {
  await mongoose.disconnect()
  await db.stop()
})
await mongoose.connect(process.env.MONGODB_URI)
const { initializeDemo } = await import('../../src/services/matchService.js')
beforeEach(async () => {
  for (const model of Object.values(mongoose.models)) await model.deleteMany({})
  await initializeDemo()
})
for (const name of ['cricketEngine','auth','security','matches','predictions','leaderboard','chat','ai','websocket','push']) {
  await import('../' + name + '.test.js')
}
