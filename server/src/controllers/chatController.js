import { Match } from '../models/Match.js'
import { publishChat, recentChat } from '../services/chatService.js'

export async function requireChatMatch(req, res, next) {
  if (!await Match.exists({ _id: req.params.id })) {
    return res.status(404).json({ error: 'Match not found' })
  }
  next()
}

export async function postChat(req, res) {
  const result = await publishChat(req.params.id, req.user, req.body.text)
  if (result.error) return res.status(result.status).json({ error: result.error })
  res.status(201).json(result)
}

export async function getChat(req, res) {
  res.json({ messages: await recentChat(req.params.id) })
}
