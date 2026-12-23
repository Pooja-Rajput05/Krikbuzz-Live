import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, required: true, min: 0 },
  state: { type: mongoose.Schema.Types.Mixed, required: true }
}, { versionKey: false })

export const Match = mongoose.model('Match', schema)
