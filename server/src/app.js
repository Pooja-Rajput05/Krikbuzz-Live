import express from 'express'
import { fileURLToPath } from 'node:url'

export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use(express.static(fileURLToPath(new URL('../../client/dist/', import.meta.url))))
