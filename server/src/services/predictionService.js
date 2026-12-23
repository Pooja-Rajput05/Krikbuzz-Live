import { Match } from '../models/Match.js'
import { Ball } from '../models/Ball.js'
import { Prediction, buckets } from '../models/Prediction.js'

export async function submitPrediction(matchId, userId, input) {
  return Match.db.transaction(async session => {
    const match = await Match.findById(matchId).session(session).lean()
    if (!match) return { error: 'Match not found', status: 404 }
    const { state, seq } = match
    // Count the first wide or no-ball as the start of an over.
    const last = seq ? await Ball.findOne({ matchId, seq }).session(session).lean() : null
    const gameId = state.gameId + (state.result ? 1 : 0)
    const innings = state.result ? 1 : last?.inningsComplete ? 2 : state.innings
    const over = !last || last.inningsComplete ? 1 : last.over + 1
    const nextInnings = innings === 1 && over === 21 && input.innings === 2 && input.over === 1
    if (!nextInnings && (input.innings !== innings || input.over !== over)) {
      return { error: 'Prediction window closed or not yet open', status: 409 }
    }

    // Touch the same document as the simulator so a racing ball forces revalidation.
    await Match.updateOne({ _id: matchId }, { $inc: { 'state.predictionVersion': 1 } }, { session })
    const [prediction] = await Prediction.create([{ ...input, userId, gameId, matchId }], { session })
    return { prediction }
  })
}

export async function settleOver(event, actualRuns, session) {
  const { matchId, gameId, innings, over, inningsComplete } = event
  const scope = { matchId, gameId, innings, status: 'pending' }
  const actual = actualRuns <= 5 ? 0 : actualRuns <= 10 ? 1 : 2
  for (const [index, bucket] of buckets.entries()) {
    const distance = Math.abs(index - actual)
    const points = [10, 3, 0][distance]
    await Prediction.updateMany({ ...scope, over, bucket },
      { $set: { status: 'settled', actualRuns, points } }, { session })
  }
  if (inningsComplete) {
    await Prediction.updateMany({ ...scope, over: { $gt: over } },
      { $set: { status: 'void' } }, { session })
  }
}
