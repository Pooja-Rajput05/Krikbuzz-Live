import { notifyWicket } from './wicketPush.js'
import { claimTick } from '../websocket/redisBus.js'
import { queueSummary, resumeSummaries } from './ai/inningsSummaryService.js'
import { startCommentary } from './ai/commentaryService.js'
import { getLeaderboard } from './leaderboardService.js'
import { broadcastBall, broadcastLeaderboard } from '../websocket/matchHub.js'
import { initializeDemo, recordDelivery } from './matchService.js'

const outcomes = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 3, 4, 4, 6, 'wicket', 'wide', 'noBall']
let queue = Promise.resolve()

// Serialize admin and automatic deliveries, even after a failed write.
export function simulate(matchId) {
  const outcome = outcomes[Math.floor(Math.random() * outcomes.length)]
  const pending = queue.then(async () => {
    const event = await recordDelivery(matchId, outcome)
    if (event) broadcastBall(event)
    if (event?.wicket) notifyWicket(event).catch(() => console.warn('Wicket alerts unavailable'))
    if (event?.inningsComplete) queueSummary(event)
    if (event?.overComplete || event?.inningsComplete || event?.gameStarted) {
      getLeaderboard(matchId, event.gameId)
        .then(board => broadcastLeaderboard(board, event.seq))
        .catch(() => console.error("Leaderboard refresh failed"))
    }
    return event
  })
  queue = pending.catch(() => {})
  return pending
}

export async function startSimulator() {
  await initializeDemo()
  let stopped = false, timer
  startCommentary()
  resumeSummaries().catch(() => console.warn("Summary recovery unavailable"))
  async function tick() {
    const started = Date.now()
    try {
      if (await claimTick()) await simulate('demo')
    } catch (error) {
      console.error('Demo delivery failed', error.code ?? error.name)
    } finally {
      if (!stopped) timer = setTimeout(tick, Math.max(0, 2500 - (Date.now() - started)))
    }
  }
  void tick()
  return async () => {
    stopped = true
    clearTimeout(timer)
    await queue
  }
}
