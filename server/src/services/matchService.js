import { Prediction } from '../models/Prediction.js'
import { settleOver } from './predictionService.js'
import { Match } from '../models/Match.js'
import { Ball } from '../models/Ball.js'
import { newGame, deliver } from './cricketEngine.js'

export async function initializeDemo() {
  await Promise.all([Match.init(), Ball.init(), Prediction.init()])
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
    const key = [ball.gameId, ball.innings, ball.over].join("-")
    let prior = match.state.overKey === key ? match.state.overRuns : 0
    // Recover an in-progress over saved before the running total was introduced.
    if (!match.state.overKey && match.seq) {
      const previous = Ball.find({ matchId, seq: { $lte: match.seq } }).sort({ seq: -1 }).session(session)
      for await (const item of previous.cursor()) {
        if (item.gameId !== ball.gameId || item.innings !== ball.innings || item.over !== ball.over) break
        prior += item.runs
      }
    }
    state.overKey = key
    state.overRuns = prior + ball.runs
    if (ball.overComplete || ball.inningsComplete) {
      await settleOver(event, state.overRuns, session)
    }
    await Match.updateOne({ _id: matchId }, { $set: { state, seq } }, { session })
    await Ball.create([event], { session })
    if (match.state.result || seq === 1) Object.defineProperty(event, 'gameStarted', { value: true })
    return event
  })
}

export function deliveries(matchId, since, through) {
  return Ball.find({ matchId, seq: { $gt: since, $lte: through } }, { _id: 0 })
    .sort({ seq: 1 }).lean().cursor()
}
