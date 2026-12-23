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
  const [pick, setPick] = useState(() => JSON.parse(sessionStorage.getItem('pick')))
  const last = balls.at(-1)
  const ready = status === 'Connected' && (match.seq === 0 || match.seq === last?.seq)
  const next = nextOver(match, last)
  const mine = user && pick?.userId === user.id ? pick : null
  const locked = mine && next && ['gameId','innings','over'].every(k => mine[k] === next[k])
  const played = mine && balls.filter(b => b.gameId === mine.gameId && b.innings === mine.innings && b.over === mine.over)
  const end = played?.at(-1)
  const runs = played?.reduce((sum,b) => sum + b.runs, 0)
  const buckets = ['0-5','6-10','11+']
  const points = mine && [10,3,0][Math.abs(buckets.indexOf(mine.bucket) - (runs <= 5 ? 0 : runs <= 10 ? 1 : 2))]
  async function submit(bucket) {
    setBusy(true)
    setError('')
    try {
      const { prediction } = await api(demo + '/predictions', { innings: next.innings, over: next.over, bucket })
      setPick(prediction)
      sessionStorage.setItem('pick', JSON.stringify(prediction))
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  return <section className="panel stack">
    <h2><Target/>Predict the over</h2>
    <p>{next ? 'Innings ' + next.innings + ' · Over ' + next.over + ' · How many runs?' : 'Final over in progress'}</p>
    <div className="choices">{buckets.map(bucket => <button key={bucket}
      className={locked && mine.bucket === bucket ? 'selected' : ''}
      disabled={!ready || !user || !next || busy || !!locked} onClick={() => submit(bucket)}>{bucket}</button>)}</div>
    {!user ? <Link to="/login">Sign in to predict →</Link> : <p role="status">{locked ? 'Submitted · ' + mine.bucket :
      end?.overComplete || end?.inningsComplete ? 'Over ' + mine.over + ' · ' + runs + ' runs · +' + points + ' pts' :
      end ? 'Locked · ' + mine.bucket : 'Exact +10 pts · Adjacent +3 pts'}</p>}
    {error && <p role="alert">{error}</p>}
  </section>
}
