import mongoose from 'mongoose'

export async function connectDatabase(uri) {
  if (!uri) {
    console.warn('MONGODB_URI missing. Database disabled.')
    return
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
}
