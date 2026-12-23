import test from 'node:test'
import assert from 'node:assert/strict'
import { api, account, demo } from './helpers/api.js'
import { recordDelivery } from '../src/services/matchService.js'
test('settle extras, ties and adjacent bucket once', async () => {
  for (const [i,bucket] of ['11+','11+','6-10','0-5'].entries()) {
    await api.post(demo+'/predictions').set('Authorization',await account('P'+i)).send({innings:1,over:1,bucket}).expect(201)
  }
  for (const outcome of ['wide',6,4,0,0,0,0,1]) await recordDelivery('demo',outcome)
  const {body} = await api.get(demo+'/leaderboard').expect(200)
  assert.deepEqual(body.leaderboard.map(row=>[row.rank,row.points]),[[1,10],[1,10],[3,3],[4,0]])
})
