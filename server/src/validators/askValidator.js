import { z } from 'zod'

export const askSchema = z.object({ question: z.string().trim().min(1).max(400) })
