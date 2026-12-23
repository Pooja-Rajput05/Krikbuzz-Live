import { pipeline } from 'node:stream/promises'
import { Match } from '../models/Match.js'
import { deliveries } from '../services/matchService.js'
import { simulate } from '../services/ballSimulator.js'

export async function listMatches(req, res) {
  const matches = await Match.find().lean()
  res.json({ matches: matches.map(({ _id, seq, state }) => ({ id: _id, seq, ...state })) })
}

export async function getBalls(req, res) {
  const { since = '0' } = req.query
  if (typeof since !== 'string' || !/^\d+$/.test(since) || !Number.isSafeInteger(Number(since))) {
    return res.status(400).json({ error: 'Expected a nonnegative integer sequence' })
  }
  const match = await Match.findById(req.params.id).select('seq').lean()
  if (!match) return res.status(404).json({ error: 'Match not found' })

  // Freeze the upper bound and stream long histories with backpressure.
  async function* history() {
    yield '{"balls":['
    let separator = ''
    for await (const ball of deliveries(match._id, Number(since), match.seq)) {
      yield separator + JSON.stringify(ball)
      separator = ','
    }
    yield ']}'
  }
  res.type('json')
  await pipeline(history(), res)
}

export async function simulateBall(req, res) {
  const ball = await simulate(req.params.id)
  if (!ball) return res.status(404).json({ error: 'Match not found' })
  res.json(ball)
}
