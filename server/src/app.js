import { matchRoutes } from './routes/matchRoutes.js'
import express from 'express'
import { fileURLToPath } from 'node:url'
import { authRoutes } from './routes/authRoutes.js'
import { errorMiddleware } from './middleware/errorMiddleware.js'

export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/matches', matchRoutes)
app.use(express.static(fileURLToPath(new URL('../../client/dist/', import.meta.url))))
app.get(['/login', '/signup', '/match', '/predict', '/ask', '/chat', '/leaderboard'], (req, res) => {
  res.sendFile(fileURLToPath(new URL('../../client/dist/index.html', import.meta.url)))
})
app.use(errorMiddleware)
