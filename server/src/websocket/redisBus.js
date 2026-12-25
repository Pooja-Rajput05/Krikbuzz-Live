import { createClient } from 'redis'
import { randomUUID } from 'node:crypto'

let publisher, subscriber
const prefix = process.env.REDIS_PREFIX || 'krikbuzz'
const channel = prefix + ':events'
const source = randomUUID()

export async function connectBus(receive, resync) {
  if (!process.env.REDIS_URL) return
  publisher = createClient({ url: process.env.REDIS_URL, disableOfflineQueue: true })
  subscriber = publisher.duplicate()
  for (const client of [publisher, subscriber]) {
    client.on('error', () => console.warn('Redis connection interrupted'))
  }
  await Promise.all([publisher.connect(), subscriber.connect()])
  await subscriber.subscribe(channel, raw => {
    try {
      const event = JSON.parse(raw)
      if (event.source !== source) receive(event.kind, event.args)
    } catch { console.warn('Invalid Redis event') }
  })
  // Pub/Sub is transient. Existing sockets need MongoDB replay after a gap.
  subscriber.on('ready', resync)
}

export function relay(kind, args) {
  if (!publisher) return
  publisher.publish(channel, JSON.stringify({ source, kind, args }))
    .catch(() => console.warn('Redis broadcast failed'))
}

export async function claimTick() {
  if (!publisher) return true
  return !!await publisher.set(prefix + ':tick', source, { NX: true, PX: 2200 })
}

// Sliding window using the same clock on both API instances.
const limit = `
local time = redis.call('TIME')
local now = time[1]*1000 + math.floor(time[2]/1000)
local key = KEYS[1]
redis.call('ZREMRANGEBYSCORE', key, '-inf', now-10000)
if redis.call('ZCARD', key) >= 5 then
  local first = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  return math.ceil((first[2]+10000-now)/1000)
end
redis.call('ZADD', key, now, ARGV[1])
redis.call('PEXPIRE', key, 10000)
return 0`

export function sharedLimit(id) {
  return publisher?.eval(limit, { keys: [prefix + ':chat:' + id], arguments: [randomUUID()] })
}

export function closeBus() {
  subscriber?.destroy()
  publisher?.destroy()
  subscriber = publisher = undefined
}
