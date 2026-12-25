import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import webpush from 'web-push'
import { api, account, demo } from './helpers/api.js'
import { notifyWicket } from '../src/services/wicketPush.js'
import { PushSubscription } from '../src/models/PushSubscription.js'

test('authenticated alerts encrypt once per wicket, reject unsafe destinations and remove expired devices', async t => {
  const pair = webpush.generateVAPIDKeys()
  const original = process.env
  t.mock.property(process, 'env', { ...original, VAPID_PUBLIC_KEY: pair.publicKey,
    VAPID_PRIVATE_KEY:pair.privateKey, VAPID_SUBJECT:'mailto:test@example.org' })
  const auth = await account()
  const path = demo + '/push'
  const sub = { endpoint:'https://fcm.googleapis.com/fcm/send/test',
    keys:{auth:randomBytes(16).toString('base64url'), p256dh:webpush.generateVAPIDKeys().publicKey} }
  await api.get(path).expect(200, {publicKey:pair.publicKey})
  await api.post(path).send(sub).expect(401)
  const post = data => api.post(path).set('Authorization',auth).send(data)
  await post({...sub, endpoint:'https://example.org/'}).expect(400)
  await post(sub).expect(200)
  await post(sub).expect(200)
  const ball = {matchId:'demo', seq:7, wicket:true, batter:'Dev', score:{runs:18,wickets:1}}
  const sent = []
  const send = t.mock.method(webpush, 'sendNotification', async (device, payload, options) => {
    const details = webpush.generateRequestDetails(device,payload,options)
    sent.push([JSON.parse(payload),details.body.includes('Dev')])
  })
  await notifyWicket({...ball, wicket:false})
  assert.equal(send.mock.callCount(),0)
  await Promise.all([notifyWicket(ball),notifyWicket(ball)])
  assert.equal(send.mock.callCount(),1)
  assert.deepEqual(sent,[[{matchId:'demo',seq:7,batter:'Dev',runs:18,wickets:1},false]])
  await post({enabled:false,endpoint:sub.endpoint}).expect(200)
  assert.equal(await PushSubscription.countDocuments(),0)
  await post(sub).expect(200)
  send.mock.mockImplementation(async () => { throw Object.assign(new Error(), {statusCode:410}) })
  await notifyWicket({...ball,seq:8})
  assert.equal(await PushSubscription.countDocuments(),0)
})
