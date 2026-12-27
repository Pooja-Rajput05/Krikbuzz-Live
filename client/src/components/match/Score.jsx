import WicketAlerts from './WicketAlerts'
import { useMatchData } from '../../context/MatchContext'
import { outcome, resultText } from '../../utils/cricket'

export function Chip({ ball }) {
  return <span className={'chip ball' + outcome(ball)}>{outcome(ball)}</span>
}

export function useScore() {
  const { match, balls, status } = useMatchData()
  const card = match.cards.at(-1)
  const last = balls.at(-1)
  const score = last?.seq > match.seq ? last.score : card
  const team = last?.seq > match.seq && last.innings !== match.innings
    ? (last.innings === 1 ? 'Mumbai' : 'Chennai') : card.team
  const latest = last?.seq > match.seq ? last : match
  const recent = balls.filter(b => b.gameId === latest.gameId && b.innings === latest.innings).slice(-6)
  const result = last?.seq > match.seq ? last.result : match.result
  return { score, team, recent, result, status, latest }
}

export default function Score() {
  const { score, team, recent, result, status, latest } = useScore()
  const [overs, extraBalls] = String(score.overs).split('.')
  const remaining = 120 - Number(overs)*6 - Number(extraBalls || 0)
  return <section className="hero panel">
    <div className="row">
      <small className="live">{status === 'Connected' ? '● LIVE' : status}</small>
      <small>T20 · Innings {latest.innings}</small>
    </div>
    <div className="score" aria-live="polite" aria-atomic="true">
      <span>{team}</span> <b key={latest.seq}>{score.runs}/{score.wickets}</b> <em>{score.overs} ov</em>
    </div>
    <div className="rates">
      <span>vs {team === 'Mumbai' ? 'Chennai' : 'Mumbai'}</span>
      <span>CRR <strong>{score.runRate?.toFixed(2) ?? '—'}</strong></span>
      {score.target && <><span>Target <strong>{score.target}</strong></span>
        <span>RRR <strong>{score.requiredRate?.toFixed(2) ?? '—'}</strong></span></>}
    </div>
    {score.target && !result && <div className="chase">
      <strong>{team} need {score.target - score.runs} from {remaining} {remaining === 1 ? 'ball' : 'balls'}</strong>
      <progress aria-label="Runs scored towards target" value={score.runs} max={score.target}/>
    </div>}
    <div className="scoreFoot"><div className="recent"><small>Last six</small>{recent.map(b => <Chip key={b.seq} ball={b}/>)}</div>
    <WicketAlerts/></div>
    {result && <strong>{resultText(result)}</strong>}
  </section>
}
