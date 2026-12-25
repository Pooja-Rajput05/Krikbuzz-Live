import { z } from 'zod'
import { teams } from '../../config/demoTeams.js'
import { Ball } from '../../models/Ball.js'
import { InningsSummary } from '../../models/InningsSummary.js'
import { broadcastSummary } from '../../websocket/matchHub.js'
import { askJSON } from './aiClient.js'

function factsFor(balls) {
  const batting = new Map(), bowling = new Map(), overs = new Map()
  const add = (map, key, value) => map.set(key, (map.get(key) ?? 0) + value)
  for (const ball of balls) {
    add(batting, ball.batter, ball.legal ? ball.runs : 0)
    add(bowling, ball.bowler, Number(ball.wicket))
    add(overs, ball.over, ball.runs)
  }
  const best = map => [...map].sort((a,b) => b[1] - a[1])[0]
  const [batter, runs] = best(batting)
  const [bowler, wickets] = best(bowling)
  const [over, total] = best(overs)
  return [
    batter + ' led the batting with ' + runs + ' runs.',
    wickets ? bowler + ' took ' + wickets + ' wickets.' : 'The batting side lost no wickets.',
    'Over ' + over + ' produced ' + total + ' runs.',
    'Sixes hit: ' + balls.filter(b => b.outcome === 6).length + '.',
    'Extras conceded: ' + balls.filter(b => !b.legal).length + '.',
    'Fours hit: ' + balls.filter(b => b.outcome === 4).length + '.'
  ]
}

async function generate(end) {
  const { matchId, gameId, innings, seq, score } = end
  const key = { matchId, gameId, innings }
  if (await InningsSummary.exists(key)) return
  const balls = []
  for await (const ball of Ball.find({ matchId, seq: { $lte: seq } }).sort({ seq: -1 }).lean().cursor()) {
    if (ball.gameId !== gameId || ball.innings !== innings) break
    balls.push(ball)
  }
  const facts = factsFor(balls.reverse())
  const team = teams[innings - 1].name
  const scoreline = team + ' finished on ' + score.runs + '/' + score.wickets + ' in ' + score.overs + ' overs.'
  const index = z.number().int().min(0).max(facts.length - 1)
  // The model selects the narrative and orders evidence. Only stored facts render.
  const choice = await askJSON(
    'Edit a cricket innings recap. Choose the most telling lead fact and exactly three distinct other highlights, ranked by importance. Include batting, bowling and a key over across the four. Return {"lead":3,"highlights":[0,1,2]} using zero-based fact indices.',
    { scoreline, facts }, z.object({ lead: index, highlights: z.array(index).length(3) })
      .refine(value => new Set([value.lead, ...value.highlights]).size === 4)
  )
  const summary = scoreline + ' ' + facts[choice.lead]
  const highlights = choice.highlights.map(i => facts[i])
  const saved = await InningsSummary.create({ ...key, seq, summary, highlights })
  broadcastSummary(saved)
}

const pending = new Set()
export function queueSummary(end) {
  if (!process.env.GEMINI_API_KEY || !end?.inningsComplete || pending.has(end.seq)) return
  pending.add(end.seq)
  async function attempt(retry) {
    try {
      await generate(end)
    } catch (error) {
      if (error.code !== 11000 && retry < 3) {
        setTimeout(() => attempt(retry + 1), 15000 * 2 ** retry).unref()
        return
      }
      if (error.code !== 11000) console.warn('Innings summary unavailable', end.seq)
    }
    pending.delete(end.seq)
  }
  void attempt(0)
}

export async function resumeSummaries() {
  if (!process.env.GEMINI_API_KEY) return
  await InningsSummary.init()
  const recent = await Ball.find({ matchId: 'demo', inningsComplete: true }).sort({ seq: -1 }).limit(4).lean()
  recent.forEach(queueSummary)
}
