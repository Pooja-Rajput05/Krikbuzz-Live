import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronDown, CircleHelp, LockKeyhole, Target, Trophy, UserRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useMatchData } from '../../context/MatchContext'
import { nextOver } from '../../utils/cricket'
import { api, demo } from '../../services/api'

const buckets = [
  { id: '0-5', label: '0–5', hint: 'Tight over' },
  { id: '6-10', label: '6–10', hint: 'Steady over' },
  { id: '11+', label: '11+', hint: 'Big over' },
]

export default function Predict() {
  const { match, balls, status, board } = useMatchData()
  const { user } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [showRules, setShowRules] = useState(false)
  const [showHistory, setShowHistory] = useState(true)
  const [picks, setPicks] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('picks')) || [] } catch { return [] }
  })

  const last = balls.at(-1)
  const ready = status === 'Connected' && (match.seq === 0 || match.seq === last?.seq)
  const next = nextOver(match, last)
  const mine = picks.filter(p => p.userId === user?.id)
  const locked = next && mine.find(p => p.gameId === next.gameId && p.innings === next.innings && p.over === next.over)
  const myRow = board?.gameId === match.gameId ? board.leaderboard?.find(r => r.userId === user?.id) : null
  const team = next ? (next.innings === 1 ? 'Mumbai' : 'Chennai') : null

  const historyRows = mine.slice(0, 8).map(pick => {
    const played = balls.filter(b => b.gameId === pick.gameId && b.innings === pick.innings && b.over === pick.over)
    const end = played.at(-1)
    const settled = Boolean(end?.overComplete || end?.inningsComplete) && !(played[0]?.seq === balls[0]?.seq && balls[0]?.seq > 1)
    if (!settled) return { pick, settled: false }
    const runs = played.reduce((sum, b) => sum + (b.runs || 0), 0)
    const actualIdx = runs <= 5 ? 0 : runs <= 10 ? 1 : 2
    const points = [10, 3, 0][Math.abs(buckets.findIndex(b => b.id === pick.bucket) - actualIdx)]
    return { pick, settled: true, runs, points }
  })

  async function submit(bucket) {
    setBusy(true)
    setError('')
    try {
      const { prediction } = await api(demo + '/predictions', { innings: next.innings, over: next.over, bucket })
      const updated = [prediction, ...picks].slice(0, 80)
      setPicks(updated)
      sessionStorage.setItem('picks', JSON.stringify(updated))
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  return (
    <section id="predict" className="card">
      <div className="predictBanner">
        <div className="row">
          <h2><Target size={22} />Call the next over</h2>
          <Link className="pointsPill" to="/leaderboard">
            <Trophy size={13} aria-hidden="true" />
            {myRow ? `${myRow.points} pts` : 'Ranks'}
          </Link>
        </div>
        <p className="predictQuestion">
          {next
            ? <>How many runs will <strong>{team}</strong> score in <strong>over {next.over}</strong>?</>
            : 'Final over in progress. Predictions reopen next innings.'}
        </p>
      </div>

      <div className="predictBody">
        <div className="choices" role="group" aria-label="Predicted run range">
          {buckets.map(({ id, label, hint }) => {
            const isLocked = locked?.bucket === id
            return (
              <button
                key={id}
                type="button"
                className={isLocked ? 'selected' : ''}
                disabled={!ready || !user || !next || busy || Boolean(locked)}
                onClick={() => submit(id)}
              >
                <span>{isLocked && <Check size={15} style={{ display: 'inline', marginRight: 4 }} />}{label}</span>
                <small style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: isLocked ? '#d1fae5' : 'var(--muted)' }}>{hint}</small>
              </button>
            )
          })}
        </div>

        {!user ? (
          <Link className="primary" to="/login">
            <UserRound size={16} aria-hidden="true" /> Sign in to lock your pick
          </Link>
        ) : (
          <div className="predictStatus" role="status">
            {locked ? (
              <><Check size={16} aria-hidden="true" /> Locked · {locked.bucket.replace('-', '–')} runs for over {next.over}</>
            ) : !next ? (
              <><LockKeyhole size={15} aria-hidden="true" /> Predictions locked</>
            ) : !ready ? (
              'Waiting for live score sync…'
            ) : (
              <><LockKeyhole size={15} aria-hidden="true" /> Closes on the first ball of over {next.over}.</>
            )}
          </div>
        )}

        <div className="row" style={{ paddingTop: 12, borderTop: '1px solid var(--line)' }}>
          <button type="button" className="textToggle" aria-expanded={showRules} onClick={() => setShowRules(v => !v)}>
            <CircleHelp size={15} aria-hidden="true" /> Scoring rules
          </button>
          <small className="mono">Exact +10 · Adjacent +3</small>
        </div>

        {showRules && (
          <p className="rulesNote">
            Choose 0–5, 6–10, or 11+ runs before the over starts (a wide or no-ball also locks the over). Extras count. Exact picks earn 10 points, adjacent ranges earn 3.
          </p>
        )}

        {user && historyRows.length > 0 && (
          <div style={{ paddingTop: 10, borderTop: '1px solid var(--line)' }}>
            <button
              type="button"
              className="row"
              style={{ width: '100%', fontSize: 13 }}
              aria-expanded={showHistory}
              onClick={() => setShowHistory(v => !v)}
            >
              <span>Your picks ({historyRows.length})</span>
              <ChevronDown size={15} style={{ transform: showHistory ? 'rotate(180deg)' : undefined }} />
            </button>
            {showHistory && (
              <ul className="picksList">
                {historyRows.map(({ pick, settled, runs, points }) => (
                  <li key={`${pick.gameId}-${pick.innings}-${pick.over}`}>
                    <span>INN {pick.innings} · OV {pick.over} <small>({pick.bucket})</small></span>
                    {settled ? <strong style={{ color: 'var(--brand)' }}>{runs}r · +{points} pts</strong> : <small>Locked</small>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {error && <p role="alert">{error}</p>}
      </div>
    </section>
  )
}
