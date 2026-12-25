import webpush from 'web-push'
import { z } from 'zod'
import { PushSubscription } from '../models/PushSubscription.js'

const hosts = new Set(['fcm.googleapis.com', 'updates.push.services.mozilla.com',
  'web.push.apple.com', 'push.services.mozilla.com'])
const endpoint = z.string().max(2048).url().refine(value => {
  const url = URL.parse(value)
  return url?.protocol === 'https:' && !url.port && !url.username && !url.password &&
    (hosts.has(url.hostname) || url.hostname.endsWith('.notify.windows.com'))
})
const subscription = z.object({
  endpoint,
  keys: z.object({
    auth: z.string().regex(/^[\w-]{22}$/),
    p256dh: z.string().regex(/^[\w-]{87}$/)
  })
})

export function pushKey() {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env
  return VAPID_PRIVATE_KEY && VAPID_SUBJECT && VAPID_PUBLIC_KEY || null
}

export async function setSubscription(req, res) {
  if (req.body?.enabled === false) {
    await PushSubscription.deleteOne({ userId:req.user._id, endpoint:endpoint.parse(req.body.endpoint) })
  } else {
    if (!pushKey()) return res.status(503).json({error:'Wicket alerts unavailable'})
    const sub = subscription.parse(req.body)
    await PushSubscription.init()
    await PushSubscription.updateOne({ endpoint:sub.endpoint }, {
      $set:{ ...sub, userId:req.user._id, matchId:req.params.id }
    }, {upsert:true})
  }
  res.json({enabled:req.body?.enabled !== false})
}

// Only the writer dispatches alerts. Replayed balls never enter this path.
export async function notifyWicket(ball) {
  if (!ball.wicket || !pushKey()) return
  const { matchId, seq, batter, score } = ball
  const payload = JSON.stringify({ matchId, seq, batter, runs:score.runs, wickets:score.wickets })
  const options = { TTL:60, timeout:8000, vapidDetails:{
    subject:process.env.VAPID_SUBJECT, publicKey:pushKey(), privateKey:process.env.VAPID_PRIVATE_KEY
  } }
  const pending = new Set()
  async function send(sub) {
    const claimed = await PushSubscription.updateOne({ _id:sub._id, lastSeq:{$lt:seq} },{$set:{lastSeq:seq}})
    if (!claimed.modifiedCount) return
    try {
      await webpush.sendNotification({endpoint:sub.endpoint, keys:sub.keys}, payload, options)
    } catch (error) {
      if ([404,410].includes(error.statusCode)) await PushSubscription.deleteOne({_id:sub._id})
      else console.warn('Wicket alert failed', error.statusCode || 'network')
    }
  }
  for await (const sub of PushSubscription.find({matchId,lastSeq:{$lt:seq}}).lean().cursor()) {
    const task = send(sub).catch(() => console.warn('Wicket subscription update failed'))
    pending.add(task)
    task.then(() => pending.delete(task))
    if (pending.size >= 10) await Promise.race(pending)
  }
  await Promise.all(pending)
}
