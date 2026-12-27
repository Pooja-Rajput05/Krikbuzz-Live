import { Link } from 'react-router-dom'
import { Radio, ChevronRight, Trophy } from 'lucide-react'
import { useMatchData } from '../context/MatchContext'
import { useAuth } from '../context/AuthContext'
import { CompactScore, Chip } from '../components/match/Score'
import Predict from '../components/predictions/Predict'
import Ask from '../components/ai/Ask'
import Chat from '../components/chat/Chat'

function LiveContext() {
  const { match, balls } = useMatchData()
  const card = match.cards?.at(-1)
  if (!card) return null
  const striker = card.batting?.[card.striker]
  const nonStriker = card.batting?.[card.nonStriker]
  const bowlerIdx = Math.floor((card.legalBalls || 0) / 6) % Math.max(1, card.bowling?.length || 1)
  const bowler = card.bowling?.[bowlerIdx]

  const overs = (() => {
    const map = new Map()
    for (const b of balls) {
      if (b.gameId !== match.gameId || b.innings !== match.innings) continue
      const entry = map.get(b.over) || { over: b.over, runs: 0, balls: [], done: false }
      entry.runs += b.runs || 0
      entry.balls.push(b)
      if (b.overComplete || b.inningsComplete) entry.done = true
      map.set(b.over, entry)
    }
    return Array.from(map.values()).filter(o => o.done).slice(-3).reverse()
  })()

  return (
    <div className="contextStack">
      <div className="card">
        <Link className="contextLink" to="/">
          <Radio size={18} aria-hidden="true" />
          Live match
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
        <div className="contextBody">
          {striker && (
            <div className="contextRow">
              <div><small>On strike</small><div><strong>{striker.name} *</strong></div></div>
              <strong>{striker.runs} <small>({striker.balls})</small></strong>
            </div>
          )}
          {nonStriker && (
            <div className="contextRow">
              <div><small>Non-striker</small><div><strong>{nonStriker.name}</strong></div></div>
              <strong>{nonStriker.runs} <small>({nonStriker.balls})</small></strong>
            </div>
          )}
          {bowler && (
            <div className="contextRow">
              <div><small>Bowling</small><div><strong>{bowler.name}</strong></div></div>
              <strong>{bowler.wickets}/{bowler.runs} <small>({Math.floor(bowler.balls / 6)}.{bowler.balls % 6})</small></strong>
            </div>
          )}
        </div>
      </div>

      {overs.length > 0 && (
        <div className="card panelPad">
          <h3 style={{ marginBottom: 8 }}>{card.team} · Recent overs</h3>
          {overs.map(o => (
            <div className="recentOverRow" key={o.over}>
              <small>Ov {o.over}</small>
              <div className="recentOverChips">
                {o.balls.map(b => <Chip key={b.seq} ball={b} />)}
              </div>
              <b>{o.runs} {o.runs === 1 ? 'run' : 'runs'}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StandingsPreview() {
  const { match, board } = useMatchData()
  const { user } = useAuth()
  const rows = board?.gameId === match.gameId ? board.leaderboard : []
  return (
    <div className="card panelPad stack">
      <div className="row">
        <h3><Trophy size={17} aria-hidden="true" /> Leaderboard</h3>
        <Link to="/leaderboard" style={{ fontSize: 13 }}>View all →</Link>
      </div>
      {rows.length ? rows.slice(0, 3).map(r => (
        <div key={r.userId} className="leaderRow" style={{ padding: '10px 0' }}>
          <span className={'place place' + r.rank}>{r.rank}</span>
          <strong style={{ flex: 1 }}>{r.name}{r.userId === user?.id ? ' (you)' : ''}</strong>
          <b>{r.points} pts</b>
        </div>
      )) : (
        <small>Make a prediction to get on the board after the over ends.</small>
      )}
    </div>
  )
}

export default function ActionPage({ mode }) {
  const { user } = useAuth()
  const { match } = useMatchData()
  return (
    <div>
      <CompactScore alwaysShow />
      <div className="actionGrid">
        <div>
          {mode === 'predict' && <Predict key={user?.id} />}
          {mode === 'ask' && <Ask key={match.gameId} />}
          {mode === 'chat' && <Chat />}
        </div>
        <div className="contextStack">
          <LiveContext />
          {mode === 'predict' && <StandingsPreview />}
        </div>
      </div>
    </div>
  )
}
