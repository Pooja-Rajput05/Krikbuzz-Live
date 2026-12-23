import bcrypt from 'bcryptjs'
import { User, createUser } from '../models/User.js'
import { generateToken } from '../utils/generateToken.js'
import { signupSchema, loginSchema } from '../validators/authValidator.js'

function sendSession(res, { id, name, email, role }) {
  res.set('Cache-Control', 'no-store').json({
    token: generateToken(id),
    user: { id, name, email, role }
  })
}

export async function signup(req, res) {
  const input = signupSchema.parse(req.body)
  const user = await createUser(input)
  sendSession(res.status(201), user)
}

export async function login(req, res) {
  const { email, password } = loginSchema.parse(req.body)
  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }
  sendSession(res, user)
}
