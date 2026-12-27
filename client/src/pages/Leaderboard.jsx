import { Link } from 'react-router-dom'
import { Target, Trophy, Medal, ArrowUpRight } from 'lucide-react'
import { useMatchData } from '../context/MatchContext'
import { useAuth } from '../context/AuthContext'
import { CompactScore } from '../components/match/Score'

export default function Leaderboard() {
  const { match, board } = useMatchData()
  const { user } = useAuth()
  const rows = board?.gameId === match.gameId ? board.leaderboard : []
  const me = rows.find(row => row.userId === user?.id)
  const top3 = rows.slice(0, 3)

  return (
    <div>
      <CompactScore alwaysShow />
      <div className="actionGrid">
        <section className="card panelPad stack">
          <div className="row">
            <h2><Trophy size={22} />Fan rankings</h2>
            <small className="mono">GAME #{match.gameId} · {rows.length} {rows.length === 1 ? 'FAN' : 'FANS'}</small>
          </div>
          {!board ? (
            <p style={{ color: 'var(--muted)' }}>Loading standings…</p>
          ) : !rows.length ? (
            <div className="convoEmpty" style={{ padding: '44px 12px' }}>
              <Medal />
              <h3>First place is open</h3>
              <p>No settled predictions yet. Lock a pick to claim the podium.</p>
              <Link className="primary" to="/predict" style={{ marginTop: 8 }}>Predict an over <ArrowUpRight size={16} /></Link>
            </div>
          ) : (
            <>
              <div className="podium" aria-label="Top three fans">
                {top3.map(row => (
                  <div key={row.userId} className={'podiumCard' + (row.rank === 1 ? ' podium1' : '')}>
                    <span className={'place place' + row.rank}>#{row.rank}</span>
                    <strong>{row.name}{row === me ? ' (you)' : ''}</strong>
                    <b>{row.points} pts</b>
                    <small>{row.predictions} {row.predictions === 1 ? 'pick' : 'picks'}</small>
                  </div>
                ))}
              </div>
              <div>
                {rows.map(row => (
                  <div key={row.userId} className={'leaderRow' + (row === me ? ' self' : '')}>
                    <span className={'place place' + row.rank}>{row.rank}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong>{row.name}{row === me ? ' (you)' : ''}</strong>
                      <small style={{ display: 'block' }}>{row.predictions} {row.predictions === 1 ? 'pick' : 'picks'}</small>
                    </div>
                    <strong className="mono" style={{ fontSize: 15, color: 'var(--brand)' }}>{row.points} pts</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <aside className="contextStack">
          <section className="card panelPad stack">
            <h3><Target size={18} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: 6 }} />Your standing</h3>
            {me ? (
              <>
                <div className="myStats">
                  <div><small>Rank</small><b>#{me.rank}</b></div>
                  <div><small>Points</small><b>{me.points}</b></div>
                  <div><small>Picks</small><b>{me.predictions}</b></div>
                </div>
                <small>{me.rank === 1 ? 'You’re leading the table.' : `${rows[0].points - me.points} points behind #1.`}</small>
              </>
            ) : (
              <small>{user ? 'Your rank appears once your first over is scored.' : 'Sign in to predict and climb the podium.'}</small>
            )}
            <Link className="primary" to={user ? '/predict' : '/login'}>
              {user ? 'Call next over' : 'Sign in to play'} <ArrowUpRight size={16} />
            </Link>
          </section>

          <section className="card panelPad stack">
            <h3>Scoring table</h3>
            <small>Pick 0–5, 6–10, or 11+ runs before the over starts.</small>
            <div className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
              <span>Exact range</span><strong className="mono" style={{ color: 'var(--brand)' }}>+10 pts</strong>
            </div>
            <div className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
              <span>Adjacent range</span><strong className="mono" style={{ color: 'var(--gold)' }}>+3 pts</strong>
            </div>
            <div className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
              <span>Other range</span><strong className="mono">0 pts</strong>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
