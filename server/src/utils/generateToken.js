import jwt from 'jsonwebtoken'

const secret = process.env.JWT_SECRET
export const tokenConfigured = Boolean(secret && secret.trim().length >= 32)

export function generateToken(userId) {
  return jwt.sign({}, secret, { subject: userId, expiresIn: '24h', algorithm: 'HS256' })
}

export function verifyToken(token) {
  return jwt.verify(token, secret, { algorithms: ['HS256'] }).sub
}
