import { z } from 'zod'

const schema = z.object({ text: z.string().trim().min(1).max(300) })

export function validateChat(req, res, next) {
  req.body = schema.parse(req.body)
  next()
}
