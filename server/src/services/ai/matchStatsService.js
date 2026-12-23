import { Ball } from '../../models/Ball.js'

export const refusal = 'I cannot answer that from the stored match data.'

function leaders(players, key) {
  const best = Math.max(0, ...players.map(player => player[key]))
  if (!best) return 'No ' + key + ' recorded yet for individual players.'
  const names = players.filter(player => player[key] === best).map(player => player.name)
  return names.join(', ') + ' — ' + best + ' ' + key + '.'
}

async function previousOver(match) {
  const { gameId, innings } = match.state
  const cursor = Ball.find({ matchId: match._id, seq: { $lte: match.seq } })
    .sort({ seq: -1 }).lean().cursor()
  let over
  let runs = 0
  for await (const ball of cursor) {
    if (ball.gameId !== gameId || ball.innings !== innings) break
    if (!over && ball.overComplete) over = ball.over
    if (!over) continue
    if (ball.over !== over) break
    runs += ball.runs
  }
  return over ? 'Over ' + over + ' produced ' + runs + ' runs.' : 'No completed over in this innings yet.'
}

export function matchStat(match, intent) {
  const cards = match.state.cards
  const current = cards.at(-1)
  const batting = cards.flatMap(card => card.batting)
  switch (intent) {
    case 'topScorer': return leaders(batting, 'runs')
    case 'mostWickets': return leaders(cards.flatMap(card => card.bowling), 'wickets')
    case 'sixes':
    case 'fours':
      return 'Match total: ' + batting.reduce((sum, p) => sum + p[intent], 0) + ' ' + intent + '.'
    case 'score':
      return cards.map(c => c.team + ' ' + c.runs + '/' + c.wickets + ' (' + c.overs + ' overs)').join(' · ')
    case 'target': return current.target ? 'Target: ' + current.target + ' runs.' : 'No chase in progress.'
    case 'runRate': return current.legalBalls ? 'Current run rate: ' + current.runRate + '.' : refusal
    case 'requiredRate':
      return current.requiredRate != null && !current.finished ? 'Required run rate: ' + current.requiredRate + '.' : 'No chase in progress.'
    case 'previousOver': return previousOver(match)
    default: return refusal
  }
}
