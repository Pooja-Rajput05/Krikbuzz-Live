import { Match } from '../models/Match.js'
import { askSchema } from '../validators/askValidator.js'
import { answerQuestion } from '../services/ai/askService.js'

export async function askMatch(req, res) {
  const { question } = askSchema.parse(req.body)
  const match = await Match.findById(req.params.id).lean()
  if (!match) return res.status(404).json({ error: 'Match not found' })
  const answer = await answerQuestion(match, question)
  if (!answer) return res.status(503).json({ error: 'Match Q&A unavailable' })
  res.json({ answer })
}
