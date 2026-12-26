import { Radio, Activity, Table2, MessagesSquare, Sparkles } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import InningsSummary from '../components/ai/InningsSummary'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useMatchData } from '../context/MatchContext'
import { api, demo } from '../services/api'
import Score from '../components/match/Score'
import { Feed, Scorecard, Commentary } from '../components/match/Details'
import Predict from '../components/predictions/Predict'
import Rankings from '../components/leaderboard/Rankings'
import Chat from '../components/chat/Chat'
import Ask from '../components/ai/Ask'

const icons = [Activity, Table2, MessagesSquare, Sparkles, Radio]
const views = { Feed, Scorecard, Chat, 'Ask AI': Ask, Commentary }

function TabIcon({icon: Icon}) { return <Icon aria-hidden="true" size={16}/> }

function Admin() {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  async function simulate() {
    setBusy(true)
    try {
      const ball = await api(demo + '/simulate', {})
      setNote('Delivery ' + ball.seq + ' saved')
    } catch (e) { setNote(e.message) }
    finally { setBusy(false) }
  }
  return <div className="row"><button disabled={busy} onClick={simulate}>Simulate ball</button><p role="status">{note}</p></div>
}

export default function MatchCentre() {
  const [params, setParams] = useSearchParams()
  const ids = ['feed', 'scorecard', 'chat', 'ask', 'commentary']
  const tab = Object.keys(views)[ids.indexOf(params.get('view'))] || 'Feed'
  const { user } = useAuth()
  const { match } = useMatchData()
  return <div className="centre">
    <h1 className="sr-only">Match centre</h1>
    <Score/>
    <Predict key={user?.id}/>
    <section id="views" className="panel stack details">
      <div className="tabs" role="group" aria-label="Match views">{Object.keys(views).map((name, i) =>
        <button key={name} aria-pressed={tab === name} onClick={() => setParams({view:ids[i]}, {preventScrollReset:true})}><TabIcon icon={icons[i]}/>{name}</button>)}</div>
      {Object.entries(views).map(([name, View]) => <div hidden={name !== tab} key={name}>
        {['Chat','Commentary'].includes(name) ? tab === name && <View/> : <View key={name === 'Ask AI' ? match.gameId : name}/>}
      </div>)}
    </section>
    <aside className="stack"><InningsSummary/><Rankings/>{user?.role === 'admin' && <Admin/>}</aside>
  </div>
}
