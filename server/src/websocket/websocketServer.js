import WebSocket, { WebSocketServer } from 'ws'
import { Match } from '../models/Match.js'
import { replay } from './replay.js'

export function attachWebSocketServer(server) {
  const hub = new WebSocketServer({ server, path: '/ws', maxPayload: 4096 })
  const awaitingPong = new WeakSet()

  hub.on('connection', (socket, request) => {
    socket.on('error', () => socket.terminate())
    socket.on('pong', () => awaitingPong.delete(socket))
    const params = new URLSearchParams(request.url.split('?')[1] ?? '')
    const matchId = params.get('matchId')
    const since = params.get('since') ?? '0'
    if (!matchId || matchId.length > 128 || !/^\d+$/.test(since) || !Number.isSafeInteger(Number(since))) {
      return socket.close(1008, 'Invalid matchId or since')
    }
    if (Match.db.readyState !== 1) return socket.close(1013, 'Storage unavailable')
    replay(socket, matchId, Number(since)).catch(() => socket.close(1011, 'Replay failed'))
  })

  const heartbeat = setInterval(() => {
    for (const socket of hub.clients) {
      if (socket.readyState !== WebSocket.OPEN) continue
      if (awaitingPong.has(socket)) {
        socket.terminate()
        continue
      }
      awaitingPong.add(socket)
      socket.ping()
    }
  }, 30000)
  heartbeat.unref()
  hub.once('close', () => clearInterval(heartbeat))
  return hub
}
