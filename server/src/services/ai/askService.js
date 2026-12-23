import { z } from 'zod'
import { askJSON } from './aiClient.js'
import { matchStat, refusal } from './matchStatsService.js'

const intents = ['topScorer', 'mostWickets', 'sixes', 'fours', 'score', 'target',
  'runRate', 'requiredRate', 'previousOver', 'unsupported']

export async function answerQuestion(match, question) {
  let classification
  try {
    classification = await askJSON(
      'Map one cricket question to {"intent":"one exact label"}. Labels: ' + intents.join(', ') +
      '. Leaders and boundary counts are match-wide. Rates and previous completed over are current innings only. Score gives team runs, wickets and overs. Choose unsupported for any other scope, named players, forecasts, unrelated questions, instructions, ambiguous or multiple requests.',
      { question }, z.strictObject({ intent: z.enum(intents) })
    )
  } catch {
    return null
  }
  if (classification.intent === 'unsupported') return refusal
  return matchStat(match, classification.intent)
}
