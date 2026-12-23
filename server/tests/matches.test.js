import test from 'node:test'
import assert from 'node:assert/strict'
import { api, account, demo } from './helpers/api.js'
import { recordDelivery, initializeDemo } from '../src/services/matchService.js'
test('health, demo, initialization recovery, admin simulation and exclusive since',async () => {
  await api.get('/api/health').expect(200,{status:'ok'})
  await recordDelivery('demo',1)
  await initializeDemo()
  const { body } = await api.get('/api/matches').expect(200)
  assert.equal(body.matches[0].seq,1)
  await api.post(demo+'/simulate').set('Authorization',await account('Admin','admin')).expect(200)
  const history = await api.get(demo+'/balls?since=1').expect(200)
  assert.deepEqual(history.body.balls.map(b=>b.seq),[2])
  await api.get(demo+'/balls?since=-1').expect(400)
  await api.get('/api/matches/missing/balls').expect(404)
})
