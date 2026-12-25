import { relay, connectBus } from './redisBus.js'
import WebSocket from 'ws'

const rooms = new Map()

export function subscribe(socket, matchId, since) {
  const room = rooms.get(matchId) ?? new Set()
  rooms.set(matchId, room)
  const fan = { socket, last: since, pending: [] }
  room.add(fan)
  socket.once('close', () => {
    room.delete(fan)
    if (!room.size) rooms.delete(matchId)
  })
  return fan
}

export function sendBall(fan, seq, message) {
  const { socket } = fan
  if (socket.readyState !== WebSocket.OPEN || seq <= fan.last) return
  if (seq !== fan.last + 1 || socket.bufferedAmount > 1024 * 1024) {
    socket.close(1013, 'Reconnect from last received sequence')
    return
  }
  socket.send(message, error => {
    if (error) socket.terminate()
  })
  fan.last = seq
}

function sendBallEvent(ball) {
  const room = rooms.get(ball.matchId)
  if (!room) return
  const message = JSON.stringify(ball)
  for (const fan of room) {
    if (fan.socket.readyState !== WebSocket.OPEN) continue
    if (fan.pending) {
      if (fan.pending.length >= 512) fan.socket.close(1013, 'Replay backlog exceeded')
      else fan.pending.push({ seq: ball.seq, message })
    } else {
      sendBall(fan, ball.seq, message)
    }
  }
}

function sendLeaderboardEvent(board, seq) {
  const room = rooms.get(board.matchId)
  if (!room) return
  const message = JSON.stringify({ type: 'leaderboard', ...board, throughSeq: seq })
  for (const fan of room) {
    if (fan.socket.readyState !== WebSocket.OPEN || fan.socket.bufferedAmount > 1024 * 1024) continue
    if ((fan.boardSeq ?? 0) >= seq) continue
    fan.boardSeq = seq
    fan.socket.send(message, error => {
      if (error) fan.socket.terminate()
    })
  }
}

function sendChatEvent(message) {
  const room = rooms.get(message.matchId)
  if (!room) return
  const payload = JSON.stringify({ type: 'chat', matchId: message.matchId, message })
  for (const { socket } of room) {
    if (socket.readyState !== WebSocket.OPEN || socket.bufferedAmount > 1024 * 1024) continue
    socket.send(payload, error => {
      if (error) socket.terminate()
    })
  }
}

function sendCommentaryEvent(matchId, seq, commentary) {
  const room = rooms.get(matchId)
  if (!room) return
  const payload = JSON.stringify({ type: 'commentary', matchId, seq, commentary })
  for (const { socket } of room) {
    if (socket.readyState === WebSocket.OPEN && socket.bufferedAmount < 1024 * 1024) {
      socket.send(payload, error => {
        if (error) socket.terminate()
      })
    }
  }
}

function sendSummaryEvent(summary) {
  const payload = JSON.stringify({ type: 'summary', summary })
  for (const { socket } of rooms.get(summary.matchId) ?? []) {
    if (socket.readyState === WebSocket.OPEN && socket.bufferedAmount < 1024 * 1024) {
      socket.send(payload, error => {
        if (error) socket.terminate()
      })
    }
  }
}

const handlers = {
  ball: sendBallEvent, leaderboard: sendLeaderboardEvent, chat: sendChatEvent,
  commentary: sendCommentaryEvent, summary: sendSummaryEvent
}

function broadcast(kind, ...args) {
  handlers[kind](...args)
  relay(kind, args)
}

export const broadcastBall = ball => broadcast('ball', ball)
export const broadcastLeaderboard = (board, seq) => broadcast('leaderboard', board, seq)
export const broadcastChat = message => broadcast('chat', message)
export const broadcastCommentary = (id, seq, text) => broadcast('commentary', id, seq, text)
export const broadcastSummary = summary => broadcast('summary', summary)

export function startBus() {
  return connectBus((kind, args) => handlers[kind](...args), () => {
    for (const room of rooms.values()) {
      for (const fan of room) fan.socket.close(1013, 'Resume after Redis reconnect')
    }
  })
}
