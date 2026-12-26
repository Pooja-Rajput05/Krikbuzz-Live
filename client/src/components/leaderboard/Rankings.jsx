import { Link } from 'react-router-dom'
import { Trophy, Medal } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useMatchData } from '../../context/MatchContext'

export default function Rankings({ full = false }) {
  const { user } = useAuth()
  const { match, board } = useMatchData()
  const rows = board?.gameId === match.gameId ? board.leaderboard : []
  const me = rows.find(row => row.userId === user?.id)
  return <section className="panel stack rankings">
    <div className="row"><h2><Trophy/>Leaderboard</h2>
      {full ? <small>{rows.length} {rows.length === 1 ? 'fan' : 'fans'}</small> : <Link to="/leaderboard">View all →</Link>}
    </div>
    {!board ? <p>Loading rankings…</p> : !rows.length ?
      <div className={full ? 'firstPick' : ''}>
        {full && <><Medal/><h3>First place is open</h3></>}
        <p>Rankings appear after predictions are scored.</p>
        {full && <Link to="/match#predict">Go to predictions →</Link>}
      </div> :
      <>
        {!full && me && <p className="accent">Your rank #{me.rank} · {me.points} pts</p>}
        <table><thead><tr><th>Rank</th><th>Fan</th>{full && <th>Picks</th>}<th>Points</th></tr></thead>
          <tbody>{(full ? rows : rows.slice(0,5)).map(row => <tr key={row.userId} className={row === me ? 'self' : ''}>
            <td><span className={'place place'+row.rank}>{row.rank}</span></td>
            <td><strong>{row.name}</strong>{row === me && <em> You</em>}</td>
            {full && <td>{row.predictions}</td>}
            <td><b>{row.points}</b></td>
          </tr>)}</tbody>
        </table>
      </>}
  </section>
}
