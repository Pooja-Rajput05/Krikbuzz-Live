import WebSocket from 'ws'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'

const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:4187'
const json = async path => (await fetch(origin + '/api/matches' + path)).json()
const head = async () => (await json('')).matches.find(m => m.id === 'demo').seq
const start = await head()
const clients = Array.from({ length: 50 }, () => {
  const socket = new WebSocket(origin.replace(/^http/, 'ws') + '/ws?matchId=demo&since=' + start)
  const events = []
  socket.on('message', raw => {
    const event = JSON.parse(raw)
    if (event.type === 'ball') events.push({ seq: event.seq, ms: Date.now() - Date.parse(event.timestamp) })
  })
  return { socket, events }
})
try {
  const deadline = Date.now() + 65000
  while (clients.some(c => c.events.length < 12) && Date.now() < deadline) await delay(100)
  const end = await head()
  await delay(1000)
  const { balls } = await json('/demo/balls?since=' + start)
  const expected = balls.filter(b => b.seq <= end).map(b => b.seq)
  assert.ok(expected.length >= 12)
  const times = []
  for (const { events } of clients) {
    const received = events.filter(e => e.seq <= end)
    assert.deepEqual(received.map(e => e.seq), expected)
    times.push(...received.map(e => e.ms))
  }
  times.sort((a,b) => a-b)
  const intervals = balls.slice(1).map((b,i) => Date.parse(b.timestamp) - Date.parse(balls[i].timestamp))
  console.log({ clients: clients.length, start, end, received: times.length, min: times[0],
    median: times[Math.floor(times.length/2)], p95: times[Math.ceil(times.length*.95)-1],
    max: times.at(-1), maxInterval: Math.max(...intervals) })
  assert.ok(times[0] >= 0 && times.at(-1) < 1000)
  assert.ok(Math.max(...intervals) <= 3000)
} finally {
  clients.forEach(c => c.socket.terminate())
}
