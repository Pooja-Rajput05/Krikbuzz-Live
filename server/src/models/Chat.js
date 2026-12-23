import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  matchId: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 300 },
  timestamp: { type: Date, default: Date.now }
}, { versionKey: false })

schema.index({ matchId: 1, timestamp: -1, _id: -1 })
export const Chat = mongoose.model('Chat', schema)
