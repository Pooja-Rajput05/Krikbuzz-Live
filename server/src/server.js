import { attachWebSocketServer } from './websocket/websocketServer.js'
import { startSimulator } from './services/ballSimulator.js'
import { app } from './app.js'
import { connectDatabase } from './config/db.js'

const port = Number(process.env.PORT || 3000)
try {
  await connectDatabase(process.env.MONGODB_URI)
} catch {
  console.error('MongoDB connection failed. Check the URI and network access.')
  process.exit(1)
}

if (process.env.MONGODB_URI) await startSimulator()
const server = app.listen(port, () => console.log('Krikbuzz Live listening on port', port))
attachWebSocketServer(server)
