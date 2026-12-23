import test from 'node:test'
import assert from 'node:assert/strict'
import { api, account, demo } from './helpers/api.js'
import { recordDelivery } from '../src/services/matchService.js'
import { Prediction } from '../src/models/Prediction.js'
test('one concurrent pick, illegal delivery locks window, reject invalid bucket', async () => {
  const auth = await account()
  const post = (bucket='6-10') => api.post(demo+'/predictions').set('Authorization',auth).send({innings:1,over:1,bucket})
  await post('12').expect(400)
  const results = await Promise.all([post(),post(),post()])
  assert.deepEqual(results.map(r=>r.status).sort(),[201,409,409])
  await recordDelivery('demo','wide')
  const second = await account('Other')
  await api.post(demo+'/predictions').set('Authorization',second).send({innings:1,over:1,bucket:'11+'}).expect(409)
  assert.equal(await Prediction.countDocuments(),1)
})
