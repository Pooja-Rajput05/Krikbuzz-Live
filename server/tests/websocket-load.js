import WebSocket from 'ws'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'

import { database } from './helpers/db.js'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:4189'
const peer = !process.env.TEST_ORIGIN && process.env.TEST_REDIS_URL ? 'http://127.0.0.1:4201' : null
if (peer) {
  process.env.REDIS_URL = process.env.TEST_REDIS_URL
  process.env.REDIS_PREFIX = 'test:' + process.pid
} else delete process.env.REDIS_URL
let db, child, secondary
async function start() {
  child = spawn(process.execPath, ['server/src/server.js'], {
    env: { ...process.env, PORT: '4189', HOST: '127.0.0.1', SIMULATOR_ENABLED:'true' }, stdio: ['ignore','pipe','inherit']
  })
  for (let i=0;i<150;i++) {
    if (child.exitCode !== null) throw new Error('Test server exited')
    if (await fetch(origin + '/api/health').then(r=>r.ok).catch(()=>false)) return
    await delay(100)
  }
  throw new Error('Test server startup timed out')
}
async function stop() {
  if (child && child.exitCode === null && !child.signalCode) {
    const closed = once(child,'exit')
    child.kill()
    await closed
  }
}
try {
  if (!process.env.TEST_ORIGIN) {
    db = await database()
    await start()
  }
  await measure()
} finally {
  await stop()
  if (secondary?.exitCode === null) {
    const closed = once(secondary, 'exit')
    secondary.kill()
    await closed
  }
  await db?.stop()
}

async function assertReady(url) {
  for (let i=0; i<100; i++) {
    if (await fetch(url + '/api/health').then(r => r.ok).catch(() => false)) return
    await delay(100)
  }
  throw new Error('Secondary startup timed out')
}

async function measure() {
  const json = async path => (await fetch(origin + '/api/matches' + path)).json()
  const head = async () => (await json('')).matches.find(m => m.id === 'demo').seq
  if (db) {
    while (await head() < 2) await delay(100)
    await stop()
    const { MongoClient } = (await import('mongoose')).default.mongo
    const client = new MongoClient(process.env.MONGODB_URI)
    const last = await client.db().collection('matches').findOne({_id:'demo'})
    await client.close()
    await start()
    if (peer) {
      secondary = spawn(process.execPath, ['server/src/server.js'], {
        env: { ...process.env, PORT:'4201', HOST:'127.0.0.1', SIMULATOR_ENABLED:'false' },
        stdio: ['ignore','inherit','inherit']
      })
      await assertReady(peer)
    }
    const deadline = Date.now() + 8000
    while (await head() === last.seq && Date.now() < deadline) await delay(100)
    assert.equal(await head(),last.seq + 1)
    console.log('Restart resumed after',last.seq)
  }
  const startSeq = await head()
  const connect = (since, index) => {
    const endpoint = peer && index % 2 ? peer : origin
    const socket = new WebSocket(endpoint.replace(/^http/, 'ws') + '/ws?matchId=demo&since=' + since)
    const events = []
    socket.on('message', raw => {
      const event = JSON.parse(raw)
      if (event.type === 'ball') events.push({ seq: event.seq, ms: Date.now() - Date.parse(event.timestamp) })
    })
    return { socket, events }
  }
  const clients = Array.from({ length: 50 }, (_, i) => connect(startSeq, i))
  try {
    if (peer) {
      const post = (url, path, body, token) => fetch(url + '/api/' + path, {
        method:'POST', headers:{'Content-Type':'application/json', Authorization:'Bearer ' + token},
        body: JSON.stringify(body)
      })
      const {token} = await (await post(origin, 'auth/signup', {
        name:'Test', email:'rate@example.org', password:'example-local-only'
      })).json()
      // No provider credentials in the fixture. The sixth request must stop before moderation.
      for (let i=0; i<6; i++) {
        const res = await post(i % 2 ? peer : origin, 'matches/demo/chat', {text:'Good shot'}, token)
        assert.equal(res.status, i === 5 ? 429 : 503)
      }
    }
    const deadline = Date.now() + 65000
    while (clients.some(c => c.events.length < 12) && Date.now() < deadline) await delay(100)
    const end = await head()
    await delay(1000)
    const { balls } = await json('/demo/balls?since=' + startSeq)
    const expected = balls.filter(b => b.seq <= end).map(b => b.seq)
    assert.ok(expected.length >= 12)
    assert.deepEqual(expected, Array.from({length: end - startSeq}, (_, i) => startSeq + i + 1))
    const times = []
    for (const { events } of clients) {
      const received = events.filter(e => e.seq <= end)
      assert.deepEqual(received.map(e => e.seq), expected)
      times.push(...received.map(e => e.ms))
    }
    times.sort((a,b) => a-b)
    const intervals = balls.slice(1).map((b,i) => Date.parse(b.timestamp) - Date.parse(balls[i].timestamp))
    console.log({ instances: peer ? 2 : 1, clients: clients.length, startSeq, end, received: times.length, min: times[0],
      median: times[Math.floor(times.length/2)], p95: times[Math.ceil(times.length*.95)-1],
      max: times.at(-1), maxInterval: Math.max(...intervals) })
    assert.ok(times[0] >= 0 && times.at(-1) < 1000)
    assert.ok(Math.max(...intervals) <= 3000)

    // Drop all connections, miss two deliveries, then verify replay and live handoff.
    for (const client of clients) client.socket.terminate()
    const timeout = Date.now() + 15000
    while (await head() < end + 2 && Date.now() < timeout) await delay(150)
    const cutoff = await head()
    assert.ok(cutoff >= end + 2)
    const sequence = Array.from({length: cutoff - end + 1}, (_, i) => end + i + 1)
    for (let i = 0; i < clients.length; i++) clients[i] = connect(end, i + 1)
    while (clients.some(c => c.events.length < sequence.length) && Date.now() < timeout) await delay(50)
    for (const { events } of clients) {
      assert.deepEqual(events.map(e => e.seq), sequence)
      assert.ok(events.at(-1).ms < 1000)
    }
    console.log('Ordered replay through', cutoff, 'and next live delivery for all', clients.length, 'clients')
  } finally {
    clients.forEach(c => c.socket.terminate())
  }
}
