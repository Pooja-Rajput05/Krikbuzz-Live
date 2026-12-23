import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(8).max(72).refine(value => Buffer.byteLength(value) <= 72)
})

export const signupSchema = loginSchema.extend({
  name: z.string().trim().min(1).max(80)
})
