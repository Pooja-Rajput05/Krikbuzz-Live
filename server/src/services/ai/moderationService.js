import { z } from 'zod'
import { askJSON } from './aiClient.js'

const BLOCK_PATTERN = /\b(fuck|shit|bitch|asshole|bastard|idiot|stupid|kill\s+yourself|die\b|rape|chutiya|madarchod|behenchod|bhosdike|gaandu|harami|kutta|kamine|saale|lund|randi|mc|bc)\b/i

function localModeration(text) {
  const normalized = String(text || '').normalize('NFKC').toLowerCase()
  return !BLOCK_PATTERN.test(normalized)
}

export async function moderate(text) {
  try {
    const result = await askJSON(
      'Classify a cricket chat message including Hindi, Hinglish, English and obfuscated slang. Block abuse, threats, slurs, harassment and personal insults. Allow friendly rivalry and criticism of play. Output {"decision":"allow"} or {"decision":"block"}.',
      { text: text.normalize('NFKC') }, z.strictObject({ decision: z.enum(['allow', 'block']) })
    )
    return result.decision === 'allow'
  } catch (error) {
    const hasProvider = Boolean(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY || process.env.FALLBACK_API_KEY)
    const transient = /HTTP (429|500|502|503|504)\b/.test(error?.message || '') || error?.name === 'TimeoutError' || error?.name === 'AbortError' || error?.name === 'TypeError'
    if (!hasProvider || !transient) throw error
    return localModeration(text)
  }
}
