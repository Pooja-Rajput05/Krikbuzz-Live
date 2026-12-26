import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Target } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useMatchData } from '../../context/MatchContext'
import { nextOver } from '../../utils/cricket'
import { api, demo } from '../../services/api'

export default function Predict() {
  const { match, balls, status } = useMatchData()
  const { user } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [picks, setPicks] = useState(() => JSON.parse(sessionStorage.getItem('picks')) || [])
  const last = balls.at(-1)
  const ready = status === 'Connected' && (match.seq === 0 || match.seq === last?.seq)
  const next = nextOver(match, last)
  const mine = picks.filter(p => p.userId === user?.id)
  const locked = next && mine.find(p => p.gameId === next.gameId && p.innings === next.innings && p.over === next.over)
  const buckets = ['0-5','6-10','11+']
  const results = []
  for (const pick of mine) {
    const played = balls.filter(b => b.gameId === pick.gameId && b.innings === pick.innings && b.over === pick.over)
    const end = played.at(-1)
    if (!end?.overComplete && !end?.inningsComplete) continue
    if (played[0].seq === balls[0].seq && balls[0].seq > 1) continue
    const runs = played.reduce((sum,b) => sum + b.runs, 0)
    const bucket = runs <= 5 ? 0 : runs <= 10 ? 1 : 2
    const points = [10,3,0][Math.abs(buckets.indexOf(pick.bucket) - bucket)]
    results.push('Game ' + pick.gameId + ' · Innings ' + pick.innings + ' · Over ' + pick.over +
      ' · ' + runs + ' runs · Estimated +' + points + ' pts')
    if (results.length === 2) break
  }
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
  return <section id="predict" className="panel stack">
    <h2><Target/>Predict the over</h2>
    <p>{next ? 'Innings ' + next.innings + ' · Over ' + next.over + ' · How many runs?' : 'Final over in progress'}</p>
    <div className="choices">{buckets.map(bucket => <button key={bucket}
      className={locked && locked.bucket === bucket ? 'selected' : ''}
      disabled={!ready || !user || !next || busy || !!locked} onClick={() => submit(bucket)}>{bucket}</button>)}</div>
    {!user ? <Link to="/login">Sign in to predict →</Link> : <p role="status">{locked ? 'Submitted · ' + locked.bucket :
      !next ? 'Predictions locked' : 'Exact +10 pts · Adjacent +3 pts'}</p>}
    {results.map(result => <p key={result}>{result}</p>)}
    {error && <p role="alert">{error}</p>}
  </section>
}
