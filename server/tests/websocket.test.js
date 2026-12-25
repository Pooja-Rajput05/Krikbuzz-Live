import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import WebSocket from 'ws'
import { app } from '../src/app.js'
import { attachWebSocketServer } from '../src/websocket/websocketServer.js'
import { simulate } from '../src/services/ballSimulator.js'
import { api, account, demo, provider } from './helpers/api.js'

test('disconnect, miss five, replay in order before concurrent delivery and receive chat', {timeout:15000}, async t=>{
  const server = app.listen(0,'127.0.0.1')
  attachWebSocketServer(server)
  await once(server,'listening')
  t.after(()=>server.close())
  const connect = async since => {
    const ws = new WebSocket('ws://127.0.0.1:'+server.address().port+'/ws?matchId=demo&since='+since)
    t.after(()=>ws.terminate())
    const events = []
    ws.on('message',raw=>events.push(JSON.parse(raw)))
    await once(ws,'open')
    return {ws,events}
  }
  const first = await connect(0)
  await simulate('demo')
  await t.waitFor(()=>assert.equal(first.events[0]?.seq,1))
  first.ws.close()
  await once(first.ws,'close')
  for(let i=0;i<5;i++) await simulate('demo')
  const second = await connect(1)
  await simulate('demo')
  provider(t,{decision:'allow'})
  await api.post(demo+'/chat').set('Authorization',await account()).send({text:'Hello'}).expect(201)
  await t.waitFor(()=>assert.ok(second.events.some(e=>e.type==='chat' && e.message.text==='Hello')))
  assert.deepEqual(second.events.filter(e=>e.type==='ball').map(e=>e.seq),[2,3,4,5,6,7])
  const invalid = await connect(100)
  assert.equal((await once(invalid.ws,'close'))[0],1008)
})

test('a completed over publishes the same settled ranking as the API', {timeout:15000}, async t => {
  const server = app.listen(0, '127.0.0.1')
  const hub = attachWebSocketServer(server)
  await once(server, 'listening')
  const ws = new WebSocket('ws://127.0.0.1:' + server.address().port + '/ws?matchId=demo&since=0')
  t.after(() => { ws.terminate(); hub.close(); server.close() })
  const boards = []
  ws.on('message', raw => {
    const event = JSON.parse(raw)
    if (event.type === 'leaderboard') boards.push(event)
  })
  await once(ws, 'open')
  await api.post(demo + '/predictions').set('Authorization', await account())
    .send({innings:1, over:1, bucket:'6-10'}).expect(201)
  let total = 0, ball
  do {
    ball = await simulate('demo')
    total += ball.runs
  } while (!ball.overComplete)
  await t.waitFor(() => assert.equal(boards.at(-1)?.throughSeq, ball.seq))
  const {body} = await api.get(demo + '/leaderboard').expect(200)
  assert.deepEqual(boards.at(-1).leaderboard, body.leaderboard)
  assert.equal(body.leaderboard[0].points, total >= 6 && total <= 10 ? 10 : 3)
})
