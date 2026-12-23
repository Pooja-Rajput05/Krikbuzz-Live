import { Match } from '../models/Match.js'
import { Ball } from '../models/Ball.js'
import { newGame, deliver } from './cricketEngine.js'

export async function initializeDemo() {
  await Promise.all([Match.init(), Ball.init()])
  await Match.updateOne({ _id: 'demo' }, {
    $setOnInsert: { seq: 0, state: newGame() }
  }, { upsert: true })
}

export async function recordDelivery(matchId, outcome) {
  return Match.db.transaction(async session => {
    const match = await Match.findById(matchId).session(session).lean()
    if (!match) return null
    const { state, ball } = deliver(match.state, outcome)
    const seq = match.seq + 1
    const event = { type: 'ball', matchId, seq, ...ball, timestamp: new Date() }
    await Match.updateOne({ _id: matchId }, { $set: { state, seq } }, { session })
    await Ball.create([event], { session })
    return event
  })
}

export function deliveries(matchId, since, through) {
  return Ball.find({ matchId, seq: { $gt: since, $lte: through } }, { _id: 0 })
    .sort({ seq: 1 }).lean().cursor()
}
