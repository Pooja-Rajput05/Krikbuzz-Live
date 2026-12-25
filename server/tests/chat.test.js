import test from 'node:test'
import assert from 'node:assert/strict'
import { api, account, demo, provider } from './helpers/api.js'
test('reject invalid, abusive and unmoderated messages before persistence',async t=>{
  const auth = await account()
  const post = text => api.post(demo+'/chat').set('Authorization',auth).send({text})
  await post('  ').expect(400)
  await post('x'.repeat(301)).expect(400)
  await post('offline').expect(503)
  provider(t,{decision:'block'})
  await post('blocked fixture').expect(422)
  await api.get(demo+'/chat').expect(200,{messages:[]})
})
test('allow five, limit sixth and reopen after ten seconds',async t=>{
  provider(t,{decision:'allow'})
  const auth = await account()
  let now = 9200.123456
  t.mock.method(performance,'now',()=>now)
  const post = () => api.post(demo+'/chat').set('Authorization',auth).send({text:'Good shot',name:'Fake'})
  for (let n=0;n<5;n++) await post().expect(201)
  await post().expect(429).expect('Retry-After','10')
  now += 9999
  await post().expect(429).expect("Retry-After","1")
  now += 1
  await post().expect(201)
  const {body} = await api.get(demo+'/chat')
  assert.equal(body.messages.length,6)
  assert.equal(body.messages[0].name,'Fan')
})
