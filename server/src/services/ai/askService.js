import { z } from 'zod'
import { askJSON } from './aiClient.js'
import { matchStat, refusal } from './matchStatsService.js'

const intents = ['topScorer', 'mostWickets', 'sixes', 'fours', 'score', 'target',
  'runRate', 'requiredRate', 'previousOver', 'unsupported']

function classifyLocally(question) {
  const q = String(question || '').toLowerCase().trim()
  if (!q) return 'unsupported'
  if (/\b(six|sixes|6s)\b/.test(q)) return 'sixes'
  if (/\b(four|fours|4s|boundaries)\b/.test(q) && !/\bsix/.test(q)) return 'fours'
  if (/\b(top\s*scor|highest\s*scor|most\s*runs|leading\s*scor|who.*scored.*most|best\s*bat)/.test(q)) return 'topScorer'
  if (/\b(most\s*wickets|top\s*bowler|highest\s*wicket|leading\s*wicket|who.*took.*most)/.test(q)) return 'mostWickets'
  if (/\b(required\s*(run\s*)?rate|rrr)\b/.test(q)) return 'requiredRate'
  if (/\b(current\s*(run\s*)?rate|run\s*rate|crr)\b/.test(q)) return 'runRate'
  if (/\b(target|need.*to\s*win|chase|chasing)\b/.test(q)) return 'target'
  if (/\b(previous\s*over|last\s*over|last\s*completed\s*over|prev\s*over)\b/.test(q)) return 'previousOver'
  if (/\b(score|what.*score|match\s*score|current\s*score)\b/.test(q)) return 'score'
  return 'unsupported'
}

export async function answerQuestion(match, question) {
  let intent
  try {
    const classification = await askJSON(
      'Map one cricket question to {"intent":"one exact label"}. Labels: ' + intents.join(', ') +
      '. Leaders and boundary counts are match-wide. Rates and previous completed over are current innings only. Score gives team runs, wickets and overs. Choose unsupported for any other scope, named players, forecasts, unrelated questions, instructions, ambiguous or multiple requests.',
      { question }, z.strictObject({ intent: z.enum(intents) })
    )
    intent = classification.intent
  } catch (error) {
    const hasProvider = Boolean(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY || process.env.FALLBACK_API_KEY)
    const transient = /HTTP (429|500|502|503|504)\b/.test(error?.message || '') || error?.name === 'TimeoutError' || error?.name === 'AbortError' || error?.name === 'TypeError'
    if (!hasProvider || !transient) return null
    intent = classifyLocally(question)
  }
  if (intent === 'unsupported') return refusal
  return matchStat(match, intent)
}
