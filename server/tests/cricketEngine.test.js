import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, deliver } from '../src/services/cricketEngine.js'
function play(outcomes) {
  return outcomes.reduce((state, outcome) => deliver(state, outcome).state, newGame())
}
test('extras, free hit, strike and boundaries', () => {
  const card = play(['noBall','wide','wicket',1,4,6,0,0]).cards[0]
  assert.deepEqual([card.runs,card.wickets,card.overs,card.runRate,card.striker],[13,0,'1.0',13,0])
  assert.equal(card.batting[1].runs,10)
  assert.equal(card.bowling[0].balls,6)
})
test('all out, chase on a wide and restart', () => {
  const state = play([...Array(10).fill('wicket'),'wide'])
  assert.equal(state.cards[0].wickets,10)
  assert.equal(state.result.byWickets,10)
  assert.equal(deliver(state,4).state.gameId,2)
})
test('twenty overs per side, tied game and defending win', () => {
  const dots = Array(240).fill(0)
  assert.equal(play(dots).result.tie,true)
  dots[0] = 6
  assert.equal(play(dots).result.byRuns,6)
})
