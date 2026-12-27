import test from 'node:test'
import assert from 'node:assert/strict'
import { api, demo, provider } from './helpers/api.js'
import { recordDelivery } from '../src/services/matchService.js'
import { generateBatch } from '../src/services/ai/commentaryService.js'
import { queueSummary } from '../src/services/ai/inningsSummaryService.js'
import { setTimeout as delay } from 'node:timers/promises'

test('Q&A computes stats, refuses unsupported intents and rejects malformed responses',async t=>{
  const ask = () => api.post(demo+'/ask').send({question:'Who is the top scorer?'})
  await ask().expect(503)
  for (const value of [6,4,1,0,0,0]) await recordDelivery('demo',value)
  let intent = 'topScorer'
  provider(t,()=>({intent}))
  assert.match((await ask()).body.answer,/Aarav.*11 runs/)
  intent = 'previousOver'
  assert.match((await ask()).body.answer,/11 runs/)
  intent = 'unsupported'
  assert.match((await ask()).body.answer,/cannot answer/)
  intent = 'made up 999'
  await ask().expect(503)
})
test('commentary stays associated with committed sequences',async t=>{
  for (let i=0;i<4;i++) await recordDelivery('demo',0)
  provider(t,({messages})=>({lines:JSON.parse(messages[1].content).map(({seq})=>({seq,text:'Dot ball.'}))}))
  assert.equal(await generateBatch(),true)
  const history = await api.get(demo+'/balls?since=0')
  assert.equal(history.body.balls.filter(b=>b.commentary==='Dot ball.').length,4)
  assert.equal(await generateBatch(),false)
})
test('one recap per innings with exactly three highlights',async t=>{
  let end
  for(let i=0;i<10;i++) end = await recordDelivery('demo','wicket')
  provider(t,{lead:1,highlights:[0,2,3]})
  queueSummary(end)
  queueSummary(end)
  for(let i=0;i<40;i++){
    const {body} = await api.get(demo+'/summaries').expect(200)
    if(body.summaries.length){
      assert.equal(body.summaries.length,1)
      assert.equal(body.summaries[0].highlights.length,3)
      return
    }
    await delay(50)
  }
  assert.fail('No summary')
})

test('stalled commentary does not prevent new delivery commits',async t=>{
  for(let i=0;i<4;i++) await recordDelivery('demo',1)
  const pending = Promise.withResolvers()
  const started = Promise.withResolvers()
  process.env.GEMINI_API_KEY = 'fixture'
  t.after(()=>{delete process.env.GEMINI_API_KEY})
  t.mock.method(globalThis,'fetch',()=>{
    started.resolve()
    return pending.promise
  })
  const generation = generateBatch()
  await started.promise
  const next = await recordDelivery('demo',4)
  assert.equal(next.seq,5)
  pending.resolve(new Response(null,{status:429}))
  await assert.rejects(generation,/429/)
  const {body} = await api.get(demo+'/balls?since=0')
  assert.ok(body.balls.every(ball=>!ball.commentary))
})

test('Gemini retries an unavailable service once within the same deadline', async t => {
  const { z } = await import('zod')
  const { askJSON } = await import('../src/services/ai/aiClient.js')
  process.env.GEMINI_API_KEY = 'fixture'
  t.after(() => { delete process.env.GEMINI_API_KEY })
  const calls = t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))
  await assert.rejects(askJSON('Classify', { text: 'Good over' }, z.strictObject({ decision: z.enum(['allow', 'block']) })), /HTTP 503/)
  assert.equal(calls.mock.callCount(), 2)
  assert.equal(calls.mock.calls[0].arguments[1].signal, calls.mock.calls[1].arguments[1].signal)
})
