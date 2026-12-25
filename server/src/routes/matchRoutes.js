import { pushKey, setSubscription } from '../services/wicketPush.js'
import { summaries } from '../controllers/summaryController.js'
import { askMatch } from '../controllers/askController.js'
import { getChat, postChat, requireChatMatch } from '../controllers/chatController.js'
import { chatRateLimiter } from '../middleware/chatRateLimiter.js'
import { validateChat } from '../validators/chatValidator.js'
import { predict, leaderboard } from '../controllers/predictionController.js'
import { Router } from 'express'
import { Match } from '../models/Match.js'
import { authenticate, requireAdmin } from '../middleware/authMiddleware.js'
import { listMatches, getBalls, simulateBall } from '../controllers/matchController.js'

export const matchRoutes = Router()
matchRoutes.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (Match.db.readyState !== 1) return res.status(503).json({ error: 'Match storage unavailable' })
  next()
})
matchRoutes.get('/', listMatches)
matchRoutes.get('/:id/balls', getBalls)
matchRoutes.post('/:id/simulate', authenticate, requireAdmin, simulateBall)
matchRoutes.post('/:id/predictions', authenticate, predict)
matchRoutes.get('/:id/leaderboard', leaderboard)
matchRoutes.get('/:id/chat', requireChatMatch, getChat)
matchRoutes.post('/:id/chat', authenticate, validateChat, requireChatMatch, chatRateLimiter, postChat)
matchRoutes.post('/:id/ask', askMatch)
matchRoutes.get('/:id/summaries', summaries)
matchRoutes.get('/:id/push', requireChatMatch, (req, res) => res.json({publicKey:pushKey()}))
matchRoutes.post('/:id/push', authenticate, requireChatMatch, setSubscription)
