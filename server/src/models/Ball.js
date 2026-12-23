import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  matchId: { type: String, required: true },
  seq: { type: Number, required: true, min: 1 },
  type: String, gameId: Number, innings: Number, over: Number,
  outcome: mongoose.Schema.Types.Mixed, legal: Boolean, runs: Number,
  wicket: Boolean, freeHit: Boolean, batter: String, bowler: String,
  overComplete: Boolean, inningsComplete: Boolean,
  score: mongoose.Schema.Types.Mixed, result: mongoose.Schema.Types.Mixed,
  commentary: String,
  timestamp: Date
}, { versionKey: false })
schema.index({ matchId: 1, seq: 1 }, { unique: true })

schema.index({ commentary: 1, seq: 1 })
export const Ball = mongoose.model('Ball', schema)
