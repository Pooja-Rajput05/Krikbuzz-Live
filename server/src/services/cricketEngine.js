import { teams } from '../config/demoTeams.js'

function newInnings(index, target = null) {
  return {
    team: teams[index].name, target, runs: 0, wickets: 0, legalBalls: 0,
    overs: '0.0', runRate: 0, requiredRate: target === null ? null : target / 20,
    extras: 0, striker: 0, nonStriker: 1, freeHit: false, finished: false,
    batting: teams[index].players.map(name => ({ name, runs: 0, balls: 0, fours: 0, sixes: 0, out: false })),
    bowling: teams[1 - index].players.slice(-5).map(name => ({ name, runs: 0, balls: 0, wickets: 0 }))
  }
}

export function newGame(gameId = 1) {
  return { gameId, innings: 1, cards: [newInnings(0)], result: null }
}

function swap(card) {
  const previous = card.striker
  card.striker = card.nonStriker
  card.nonStriker = previous
}

function rate(runs, balls) {
  return balls ? Number((6 * runs / balls).toFixed(2)) : null
}

// Advance a private copy so transaction retries never reuse mutated state.
export function deliver(previous, outcome) {
  const state = previous.result ? newGame(previous.gameId + 1) : structuredClone(previous)
  if (state.cards[0].finished && state.innings === 1) {
    state.innings = 2
    state.cards.push(newInnings(1, state.cards[0].runs + 1))
  }
  const { gameId, innings } = state
  const card = state.cards.at(-1)
  const over = Math.floor(card.legalBalls / 6) + 1
  const bowler = card.bowling[(over - 1) % 5]
  const batter = card.batting[card.striker]
  const freeHit = card.freeHit
  if (freeHit && outcome === 'wicket') outcome = 0
  const legal = outcome !== 'wide' && outcome !== 'noBall'
  const wicket = outcome === 'wicket'
  const runs = legal ? (wicket ? 0 : outcome) : 1
  card.runs += runs
  bowler.runs += runs
  if (!legal) {
    card.extras++
    if (outcome === 'noBall') card.freeHit = true
  } else {
    card.freeHit = false
    card.legalBalls++
    bowler.balls++
    batter.balls++
    batter.runs += runs
    if (runs === 4) batter.fours++
    if (runs === 6) batter.sixes++
    if (wicket) {
      bowler.wickets++
      card.wickets++
      batter.out = true
      if (card.wickets < 10) card.striker = card.wickets + 1
    } else if (runs % 2) swap(card)
  }

  const overComplete = legal && card.legalBalls % 6 === 0
  const won = innings === 2 && card.runs >= card.target
  card.finished = won || card.wickets === 10 || card.legalBalls === 120
  if (overComplete && !card.finished) swap(card)
  card.overs = Math.floor(card.legalBalls / 6) + '.' + (card.legalBalls % 6)
  card.runRate = rate(card.runs, card.legalBalls)
  if (innings === 2) {
    card.requiredRate = won ? 0 : card.finished ? null : rate(card.target - card.runs, 120 - card.legalBalls)
    if (card.finished) {
      const difference = state.cards[0].runs - card.runs
      if (won) state.result = { winner: card.team, byWickets: 10 - card.wickets }
      else if (difference === 0) state.result = { tie: true }
      else state.result = { winner: state.cards[0].team, byRuns: difference }
    }
  }

  const ball = {
    gameId, innings, over, outcome, legal, runs, wicket, freeHit,
    batter: batter.name, bowler: bowler.name, overComplete, inningsComplete: card.finished,
    score: { runs: card.runs, wickets: card.wickets, overs: card.overs,
      runRate: card.runRate, requiredRate: card.requiredRate, target: card.target },
    result: state.result
  }
  return { state, ball }
}
