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
