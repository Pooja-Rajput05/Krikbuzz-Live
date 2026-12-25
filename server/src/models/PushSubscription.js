import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  endpoint: { type: String, required: true, unique: true },
  keys: { auth: String, p256dh: String },
  matchId: { type: String, required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  lastSeq: { type: Number, default: 0 }
}, { versionKey: false })

export const PushSubscription = mongoose.model('PushSubscription', schema)
