import { setTimeout as delay } from 'node:timers/promises'
import WebSocket from 'ws'
import { Match } from '../models/Match.js'
import { deliveries } from '../services/matchService.js'
import { subscribe, sendBall } from './matchHub.js'

export async function replay(socket, matchId, since) {
  // Subscribe before reading the cutoff so a concurrent commit cannot be missed.
  const fan = subscribe(socket, matchId, since)
  const match = await Match.findById(matchId).select('seq').lean()
  if (socket.readyState !== WebSocket.OPEN) return
  if (!match || since > match.seq) return socket.close(1008, 'Unknown match or invalid sequence')

  if (since < match.seq) {
    for await (const ball of deliveries(matchId, since, match.seq)) {
      const deadline = Date.now() + 10000
      while (socket.readyState === WebSocket.OPEN && socket.bufferedAmount > 256 * 1024) {
        if (Date.now() > deadline) return socket.close(1013, 'Replay stalled')
        await delay(25)
      }
      if (socket.readyState !== WebSocket.OPEN) return
      sendBall(fan, ball.seq, JSON.stringify(ball))
    }
  }
  if (fan.last !== match.seq) return socket.close(1011, 'Incomplete history')

  // No await between draining and switching to live mode. Overlap is deduplicated.
  for (const { seq, message } of fan.pending) sendBall(fan, seq, message)
  fan.pending = null
}
