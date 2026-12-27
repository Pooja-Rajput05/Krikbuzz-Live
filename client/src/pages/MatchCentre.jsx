import { useRef, useState } from 'react'
import { Activity, Table2, ChartNoAxesCombined, Radio, RotateCcw } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useMatchData } from '../context/MatchContext'
import { api, demo } from '../services/api'
import Score, { CompactScore } from '../components/match/Score'
import { Feed, Scorecard, Commentary, Insights } from '../components/match/Details'
import { CatchUpModal } from '../components/match/MatchPulse'

const tabs = [
  { id: 'feed', label: 'Commentary', Icon: Activity, Component: Feed },
  { id: 'scorecard', label: 'Scorecard', Icon: Table2, Component: Scorecard },
  { id: 'insights', label: 'Insights', Icon: ChartNoAxesCombined, Component: Insights },
  { id: 'ai', label: 'AI Feed', Icon: Radio, Component: Commentary },
]

function AdminBar() {
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  async function simulate() {
    setBusy(true)
    try {
      const ball = await api(demo + '/simulate', {})
      setNote(`Delivery ${ball.seq} saved`)
    } catch (e) { setNote(e.message) }
    finally { setBusy(false) }
  }
  return (
    <div className="card panelPad row">
      <small>Admin simulator control</small>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {note && <small role="status">{note}</small>}
        <button className="primary" disabled={busy} onClick={simulate}>Simulate ball</button>
      </div>
    </div>
  )
}

export default function MatchCentre() {
  const [params, setParams] = useSearchParams()
  const activeTab = tabs.find(t => t.id === params.get('view')) || tabs[0]
  const [catchUpOpen, setCatchUpOpen] = useState(false)
  const heroRef = useRef(null)
  const { user } = useAuth()
  const { match, balls } = useMatchData()

  return (
    <div className="matchMain">
      <h1 className="sr-only">Krikbuzz Live · Match centre</h1>
      <CompactScore targetRef={heroRef} />
      <Score sectionRef={heroRef} />

      <section id="views" className="card" aria-label="Match details">
        <div className="detailsHead">
          <div className="tabs" role="group" aria-label="Match views">
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeTab.id === id}
                onClick={() => setParams({ view: id }, { preventScrollReset: true })}
              >
                <Icon aria-hidden="true" size={16} />
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="catchPill"
            onClick={() => setCatchUpOpen(true)}
            title="Catch up on the last 12 deliveries"
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>Catch up</span>
          </button>
        </div>

        <div className="detailsBody">
          {tabs.map(({ id, Component }) => (
            <div hidden={activeTab.id !== id} key={id}>
              {id === 'ai' ? activeTab.id === id && <Component /> : <Component key={id + '-' + match.gameId} />}
            </div>
          ))}
        </div>
      </section>

      {user?.role === 'admin' && <AdminBar />}

      <CatchUpModal
        open={catchUpOpen}
        onClose={() => setCatchUpOpen(false)}
        balls={balls}
        gameId={match.gameId}
      />
    </div>
  )
}
