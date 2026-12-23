import { Link } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useMatchData } from '../../context/MatchContext'

export default function Rankings({ full = false }) {
  const { user } = useAuth()
  const { match, board } = useMatchData()
  const rows = board?.gameId === match.gameId ? board.leaderboard : []
  const me = rows.find(row => row.userId === user?.id)
  return <section className="panel stack">
    <div className="row"><h2><Trophy/>Leaderboard</h2>{!full && <Link to="/leaderboard">View all →</Link>}</div>
    {!board ? <p>Loading rankings…</p> : !rows.length ? <p>Rankings appear after predictions are scored.</p> :
      <>
        {full && <div className="podium">{rows.slice(0,3).map(row =>
          <div key={row.userId}><small>#{row.rank}</small><strong>{row.name}</strong>{row.points} pts</div>)}</div>}
        {me && <p className="accent">Your rank #{me.rank} · {me.points} pts</p>}
        {(full ? rows : rows.slice(0,5)).map(row => <div key={row.userId} className="rank">
          <small>#{row.rank}</small><strong>{row.name}</strong><span>{row.points} pts</span></div>)}
      </>}
  </section>
}
