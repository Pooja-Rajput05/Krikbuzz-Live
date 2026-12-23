import { z } from 'zod'
import { askJSON } from './aiClient.js'

export async function moderate(text) {
  const result = await askJSON(
    'Classify a cricket chat message including Hindi, Hinglish, English and obfuscated slang. Block abuse, threats, slurs, harassment and personal insults. Allow friendly rivalry and criticism of play. Output {"decision":"allow"} or {"decision":"block"}.',
    { text: text.normalize('NFKC') }, z.strictObject({ decision: z.enum(['allow', 'block']) })
  )
  return result.decision === 'allow'
}
