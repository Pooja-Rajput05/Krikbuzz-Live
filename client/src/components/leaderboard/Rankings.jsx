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
    {!full && <div className="row"><h2><Trophy/>Leaderboard</h2><Link to="/leaderboard">View all →</Link></div>}
    {!board ? <p>Loading rankings…</p> : !rows.length ? <div className="stack"><p>Rankings appear after predictions are scored.</p>{full && <><p>Pick the next over’s runs. Earn 10 points for an exact bucket or 3 for a neighbouring one.</p><Link to="/match">Make a prediction →</Link></>}</div> :
      <>
        {full && <div className="podium">{rows.slice(0,3).map(row =>
          <div key={row.userId}><small>#{row.rank}</small><strong>{row.name}</strong>{row.points} pts</div>)}</div>}
        {me && <p className="accent">Your rank #{me.rank} · {me.points} pts</p>}
        {(full ? rows : rows.slice(0,5)).map(row => <div key={row.userId} className="rank">
          <small>#{row.rank}</small><strong>{row.name}</strong><span>{row.points} pts</span></div>)}
      </>}
  </section>
}
