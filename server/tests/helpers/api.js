import request from 'supertest'
import { app } from '../../src/app.js'
import { User } from '../../src/models/User.js'
import { generateToken } from '../../src/utils/generateToken.js'
export const api = request(app)
export const demo = '/api/matches/demo'
export async function account(name = 'Fan', role = 'fan') {
  const user = await User.create({ name, email: name + '@example.org', role, passwordHash: 'unused' })
  return 'Bearer ' + generateToken(user.id)
}
export function provider(t, value) {
  process.env.GEMINI_API_KEY = 'fixture'
  t.after(() => { delete process.env.GEMINI_API_KEY })
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const content = JSON.stringify(typeof value === 'function' ? value(JSON.parse(options.body)) : value)
    return Response.json({ choices: [{ message: { content } }] })
  })
}
