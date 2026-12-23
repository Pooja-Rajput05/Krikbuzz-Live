import { ZodError } from 'zod'

export function errorMiddleware(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error instanceof ZodError) {
    return res.status(400).json({ error: 'Invalid input', fields: error.issues.map(issue => issue.path.join('.')) })
  }
  if (error.code === 11000 && error.keyPattern?.email) {
    return res.status(409).json({ error: 'Email already registered' })
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'Invalid request' })
  }
  res.status(500).json({ error: 'Internal server error' })
}
