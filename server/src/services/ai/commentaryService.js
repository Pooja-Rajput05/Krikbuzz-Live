import { z } from 'zod'
import { Ball } from '../../models/Ball.js'
import { broadcastCommentary } from '../../websocket/matchHub.js'
import { askJSON } from './aiClient.js'

const size = Number(process.env.COMMENTARY_BATCH_SIZE || 4)
const batchSize = Number.isInteger(size) && size >= 1 && size <= 12 ? size : 4

export async function generateBatch() {
  // Catch up from the live edge after an outage, keeping each batch chronological.
  const balls = await Ball.find({ commentary: null }).sort({ seq: -1 }).limit(batchSize).lean()
  balls.reverse()
  if (!balls.length) return false
  if (balls.length < batchSize && Date.now() - balls[0].timestamp.getTime() < 10000) return false

  const input = balls.map(({ seq, batter, bowler, outcome }) => ({ seq, batter, bowler, outcome }))
  const schema = z.object({ lines: z.array(z.object({
    seq: z.number().int(), text: z.string().trim().min(1).max(160).regex(/^[^\r\n]+$/)
  })).length(input.length) })
  const { lines } = await askJSON(
    'Write one concise cricket commentary sentence for each independent delivery. Numeric outcome means runs off the bat. wide and noBall add one extra each. Use only that delivery. Never invent shot direction, dismissal method, score, milestones or context. Spell out runs. Return {"lines":[{"seq":integer,"text":"sentence"}]} in input order.',
    input, schema, 100 * input.length
  )
  if (lines.some((line, i) => line.seq !== input[i].seq)) throw new Error('Unexpected sequence')
  for (const [i, ball] of balls.entries()) {
    const commentary = lines[i].text
    const saved = await Ball.updateOne({ _id: ball._id, commentary: null }, { $set: { commentary } })
    if (saved.modifiedCount) broadcastCommentary(ball.matchId, ball.seq, commentary)
  }
  return true
}

export function startCommentary() {
  const interval = Math.max(250, Number(process.env.COMMENTARY_INTERVAL_MS) || 250)
  if (!process.env.GEMINI_API_KEY) return
  let failures = 0
  async function processQueue() {
    let wait
    try {
      wait = await generateBatch() ? interval : 1000
      failures = 0
    } catch {
      wait = Math.min(60000, 1000 * 2 ** Math.min(++failures, 6))
      if (failures === 1) console.warn('Commentary delayed. Retrying pending deliveries.')
    }
    setTimeout(processQueue, wait).unref()
  }
  void processQueue()
}
