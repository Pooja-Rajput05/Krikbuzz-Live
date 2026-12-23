import { z } from 'zod'
import { buckets } from '../models/Prediction.js'

export const predictionSchema = z.object({
  innings: z.number().int().min(1).max(2),
  over: z.number().int().min(1).max(20),
  bucket: z.enum(buckets)
})
