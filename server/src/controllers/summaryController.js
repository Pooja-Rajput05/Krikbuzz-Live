import { InningsSummary } from '../models/InningsSummary.js'
import { Match } from '../models/Match.js'

export async function summaries(req, res) {
  const matchId = req.params.id
  if (!await Match.exists({ _id: matchId })) return res.status(404).json({ error: 'Match not found' })
  const summaries = await InningsSummary.find({ matchId }).sort({ gameId: -1, innings: -1 }).limit(4).lean()
  res.json({ summaries })
}
