export const outcome = ball => ({ wide: 'Wd', noBall: 'Nb', wicket: 'W' })[ball.outcome] ?? ball.runs

export function nextOver(match, last) {
  if (!last || last.inningsComplete) {
    return { gameId: match.gameId + Number(Boolean(match.result)), innings: match.result ? 1 : last ? 2 : 1, over: 1 }
  }
  if (last.over === 20) return last.innings === 1 ? { gameId: match.gameId, innings: 2, over: 1 } : null
  return { gameId: match.gameId, innings: last.innings, over: last.over + 1 }
}

export function resultText(result) {
  if (result.tie) return 'Match tied'
  return result.winner + ' won by ' + (result.byRuns ? result.byRuns + ' runs' : result.byWickets + ' wickets')
}
