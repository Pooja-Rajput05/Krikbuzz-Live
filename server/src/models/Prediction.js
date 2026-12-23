import mongoose from 'mongoose'

export const buckets = ['0-5', '6-10', '11+']
const schema = new mongoose.Schema({
  matchId: { type: String, required: true },
  gameId: { type: Number, required: true },
  innings: { type: Number, required: true },
  over: { type: Number, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  bucket: { type: String, enum: buckets, required: true },
  status: { type: String, enum: ['pending', 'settled', 'void'], default: 'pending' },
  points: Number,
  actualRuns: Number
}, { timestamps: true })

schema.index({ matchId: 1, gameId: 1, innings: 1, over: 1, userId: 1 }, { unique: true })
export const Prediction = mongoose.model('Prediction', schema)
