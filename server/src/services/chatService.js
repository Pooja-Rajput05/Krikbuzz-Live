import { moderate } from './ai/moderationService.js'
import { Chat } from '../models/Chat.js'
import { broadcastChat } from '../websocket/matchHub.js'

export async function publishChat(matchId, user, text) {
  let allowed
  try {
    allowed = await moderate(text)
  } catch {
    return { status: 503, error: "Moderation unavailable" }
  }
  if (!allowed) return { status: 422, error: "Message blocked by moderation" }
  const message = await Chat.create({ matchId, userId: user._id, name: user.name, text })
  broadcastChat(message)
  return { message }
}

export async function recentChat(matchId) {
  const messages = await Chat.find({ matchId }).sort({ timestamp: -1, _id: -1 }).limit(50).lean()
  return messages.reverse()
}
