import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  matchId: String, gameId: Number, innings: Number, seq: Number,
  summary: String, highlights: [String]
}, { versionKey: false })
schema.index({ matchId: 1, gameId: 1, innings: 1 }, { unique: true })
export const InningsSummary = mongoose.model('InningsSummary', schema)
