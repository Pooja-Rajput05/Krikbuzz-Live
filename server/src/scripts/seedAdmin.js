import mongoose from 'mongoose'
import { connectDatabase } from '../config/db.js'
import { createUser } from '../models/User.js'
import { signupSchema } from '../validators/authValidator.js'

const admin = signupSchema.safeParse({
  name: 'Match admin',
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD
})

if (!admin.success || !process.env.MONGODB_URI) {
  console.error('Provide MONGODB_URI, a valid ADMIN_EMAIL and a strong ADMIN_PASSWORD.')
  process.exitCode = 1
} else {
  try {
    await connectDatabase(process.env.MONGODB_URI)
    await createUser(admin.data, 'admin')
    console.log('Admin created.')
  } catch (error) {
    console.error(error.code === 11000 ? 'Email already registered. Account unchanged.' : 'Admin creation failed.')
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}
