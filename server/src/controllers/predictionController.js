import { Match } from '../models/Match.js'
import { predictionSchema } from '../validators/predictionValidator.js'
import { submitPrediction } from '../services/predictionService.js'
import { getLeaderboard } from '../services/leaderboardService.js'

export async function predict(req, res) {
  const input = predictionSchema.parse(req.body)
  try {
    const result = await submitPrediction(req.params.id, req.user._id, input)
    if (result.error) return res.status(result.status).json({ error: result.error })
    res.status(201).json(result)
  } catch (error) {
    if (error.code !== 11000) throw error
    res.status(409).json({ error: 'Already predicted this over' })
  }
}

export async function leaderboard(req, res) {
  const match = await Match.findById(req.params.id).select('state.gameId').lean()
  if (!match) return res.status(404).json({ error: 'Match not found' })
  res.json(await getLeaderboard(match._id, match.state.gameId))
}
