import { Prediction } from '../models/Prediction.js'

export async function getLeaderboard(matchId, gameId) {
  const rows = await Prediction.aggregate([
    { $match: { matchId, gameId, status: 'settled' } },
    { $group: { _id: '$userId', points: { $sum: '$points' }, predictions: { $sum: 1 } } },
    { $sort: { points: -1, _id: 1 } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user',
      pipeline: [{ $project: { name: 1 } }] } },
    { $project: { _id: 0, userId: '$_id', name: { $first: '$user.name' }, points: 1, predictions: 1 } }
  ])
  let rank = 0
  const leaderboard = rows.map((row, index) => {
    if (row.points !== rows[index - 1]?.points) rank = index + 1
    return { ...row, rank }
  })
  return { matchId, gameId, leaderboard }
}
