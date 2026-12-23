import { Match } from '../models/Match.js'
import { publishChat, recentChat } from '../services/chatService.js'

export async function requireChatMatch(req, res, next) {
  if (!await Match.exists({ _id: req.params.id })) {
    return res.status(404).json({ error: 'Match not found' })
  }
  next()
}

export async function postChat(req, res) {
  const message = await publishChat(req.params.id, req.user, req.body.text)
  res.status(201).json({ message })
}

export async function getChat(req, res) {
  res.json({ messages: await recentChat(req.params.id) })
}
