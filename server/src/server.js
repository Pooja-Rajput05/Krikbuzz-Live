import { startBus } from './websocket/matchHub.js'
import { closeBus } from './websocket/redisBus.js'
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

await startBus()
const stopSimulator = process.env.MONGODB_URI && process.env.SIMULATOR_ENABLED !== 'false' ? await startSimulator() : null
const server = app.listen(port, process.env.HOST || '0.0.0.0', () => console.log('Krikbuzz Live listening on port', port))
const hub = attachWebSocketServer(server)

export async function shutdown() {
  const closed = new Promise(resolve => server.close(resolve))
  for (const socket of hub.clients) socket.terminate()
  hub.close()
  await Promise.all([closed, stopSimulator?.()])
  closeBus()
}
