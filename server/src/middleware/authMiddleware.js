import { User } from '../models/User.js'
import { tokenConfigured, verifyToken } from '../utils/generateToken.js'

export function authReady(req, res, next) {
  if (!tokenConfigured || User.db.readyState !== 1) {
    return res.status(503).json({ error: 'Authentication unavailable' })
  }
  next()
}

export async function authenticate(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1]
  if (!token) return res.status(401).json({ error: 'Bearer token required' })
  if (!tokenConfigured || User.db.readyState !== 1) {
    return res.status(503).json({ error: 'Authentication unavailable' })
  }
  let id
  try {
    id = verifyToken(token)
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
  req.user = await User.findById(id)
  if (!req.user) return res.status(401).json({ error: 'Unknown account' })
  next()
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' })
  next()
}
