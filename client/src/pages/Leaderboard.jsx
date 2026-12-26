import { Link } from 'react-router-dom'
import { Target, Trophy, ArrowUpRight } from 'lucide-react'
import Rankings from '../components/leaderboard/Rankings'
import { useMatchData } from '../context/MatchContext'
import { useAuth } from '../context/AuthContext'

export default function Leaderboard() {
  const {match, board} = useMatchData()
  const {user} = useAuth()
  const rows = board?.gameId === match.gameId ? board.leaderboard : []
  const me = rows.find(row => row.userId === user?.id)
  return <div className="league">
    <section className="leagueBanner">
      <div className="cup" aria-hidden="true"><Trophy strokeWidth={1.2}/></div>
      <small>Game {match.gameId} · Mumbai vs Chennai</small>
      <h1>Fan rankings</h1>
      <p>Predict the next over. Climb the table.</p>
    </section>
    <div className="standings">
      <Rankings full/>
      <aside className="stack">
        <section className="panel stack">
          <h2><Target/>Your game</h2>
          {me ? <><div className="myStats"><div>Rank<b>#{me.rank}</b></div><div>Points<b>{me.points}</b></div><div>Picks<b>{me.predictions}</b></div></div>
            <p>{me.rank === 1 ? 'You’re leading the table.' : (rows[0].points-me.points)+' points behind the leader.'}</p></>
            : <p>{user ? 'Your rank appears once your first over is scored.' : 'Sign in to make predictions and track your rank.'}</p>}
          <Link className="primary" to={user ? '/match#predict' : '/login'}>{user ? 'Predict an over' : 'Sign in to play'} <ArrowUpRight/></Link>
        </section>
        <section className="panel stack rules">
          <h2>How to score</h2>
          <p>Choose 0–5, 6–10 or 11+ runs before the over starts.</p>
          <div className="row">Exact range <b>+10 pts</b></div>
          <div className="row">Adjacent range <b>+3 pts</b></div>
          <div className="row">Other range <b>0 pts</b></div>
          <p>Points update after each over and reset with each new game.</p>
        </section>
      </aside>
    </div>
  </div>
}
