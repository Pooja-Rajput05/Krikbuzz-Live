import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['fan', 'admin'], default: 'fan', required: true }
}, { timestamps: true })

export const User = mongoose.model('User', schema)

export async function createUser({ name, email, password }, role = 'fan') {
  // Wait for the unique index before accepting concurrent registrations.
  await User.init()
  const passwordHash = await bcrypt.hash(password, 12)
  return User.create({ name, email, passwordHash, role })
}
