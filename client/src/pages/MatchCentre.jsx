import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Activity, Table2, ChartNoAxesCombined, Radio, RotateCcw, ArrowRight, Sparkles, Target, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useActiveMatch } from '../context/ActiveMatchContext'
import { useMatchData } from '../context/MatchContext'
import { api, demo } from '../services/api'
import Score, { CompactScore, TeamCrest, Chip, useScore } from '../components/match/Score'
import { Feed, Scorecard, Commentary, Insights } from '../components/match/Details'
import { CatchUpModal, OverExplorer } from '../components/match/MatchPulse'
import { CountryFlag } from '../components/common/CountryFlag'
import { INTL_MATCHES, useIntlPreview } from '../data/intlMatches'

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

function IntlMatchView({ fixture }) {
  const state = useIntlPreview(fixture)
  if (!state) return null
  const rr = state.legal ? ((state.runs * 6) / state.legal).toFixed(2) : '0.00'
  const ballsLeft = Math.max(0, 120 - state.legal)
  const target = fixture.first ? fixture.first.runs + 1 : null
  const need = target ? Math.max(0, target - state.runs) : null
  const rrr = target && ballsLeft > 0 ? ((need * 6) / ballsLeft).toFixed(2) : null
  const equation = target
    ? `${fixture.home.name} need ${need} ${need === 1 ? 'run' : 'runs'} from ${ballsLeft} balls`
    : `${fixture.home.name} batting first · ${ballsLeft} balls left`
  const recent = state.balls.slice(-6)
  const striker = fixture.home.batters[state.wickets % fixture.home.batters.length]
  const nonStriker = fixture.home.batters[(state.wickets + 1) % fixture.home.batters.length]
  const bowler = fixture.bowlers[Math.floor(state.legal / 6) % fixture.bowlers.length]

  return (
    <div className="stack" style={{ gap: 14 }}>
      <section className="arenaHero" aria-label={`${fixture.home.name} vs ${fixture.away.name} scoreboard`}>
        <div className="arenaTop">
          <div className="arenaMeta">
            <span className="liveTag"><i aria-hidden="true" />LIVE</span>
            <span>{fixture.format}</span>
            <span>·</span>
            <span>{fixture.series}</span>
            <span>·</span>
            <span>{fixture.first ? 'INN 2' : 'INN 1'}</span>
          </div>
          <small style={{ color: '#a7f3d0', fontFamily: 'var(--font-mono)' }}>SIMULATED PREVIEW</small>
        </div>

        <div className="arenaBody">
          <div>
            <div className="versusRow">
              <span className="crestPill batting">
                <CountryFlag code={fixture.home.code} size={24} />
                {fixture.home.name}
              </span>
              <span className="vsChip">VS</span>
              <span className="crestPill">
                <CountryFlag code={fixture.away.code} size={24} />
                {fixture.away.name}
              </span>
            </div>

            <div className="scoreLine">
              <strong className="scoreBig" key={state.seq}>{state.runs}/{state.wickets}</strong>
              <span className="scoreOv">{`${Math.floor(state.legal / 6)}.${state.legal % 6}`} ov</span>
            </div>
            <p className="oppSummary">
              {fixture.away.name}: {fixture.first ? <strong>{fixture.first.runs}/{fixture.first.wickets} ({fixture.first.overs} ov)</strong> : 'Yet to bat'}
            </p>

            <div className="eqBadge"><Zap size={15} aria-hidden="true" />{equation}</div>

            <div className="ratePills">
              <span className="ratePill">CRR <strong>{rr}</strong></span>
              {rrr && <span className="ratePill">RRR <strong>{rrr}</strong></span>}
              {target && <span className="ratePill">TARGET <strong>{target}</strong></span>}
            </div>

            {recent.length > 0 && (
              <div className="heroLastSix">
                <small>LAST 6</small>
                <div className="explorerChips" style={{ flex: 'none' }}>
                  {recent.map(b => <Chip key={b.seq} ball={b} />)}
                </div>
              </div>
            )}

            <div className="heroActions">
              <Link className="heroCtaPrimary" to="/predict"><Target size={15} />Predict {fixture.label} <ArrowRight size={15} /></Link>
              <Link className="heroCtaGhost" to="/ask"><Sparkles size={15} />Ask AI</Link>
            </div>
          </div>

          <OverExplorer
            gameId={1}
            innings={fixture.first ? 2 : 1}
            balls={state.balls}
            finished={state.legal >= 120 || state.wickets >= 10}
          />
        </div>
      </section>

      <div className="onfieldGrid">
        <div className="onfieldCard">
          <small>On strike</small>
          <div className="onfieldCardRow"><span>{striker} *</span><strong>{Math.floor(state.runs * 0.48)} <em>({Math.max(1, Math.floor(state.legal * 0.45))})</em></strong></div>
        </div>
        <div className="onfieldCard">
          <small>Non-striker</small>
          <div className="onfieldCardRow"><span>{nonStriker}</span><strong>{Math.floor(state.runs * 0.34)} <em>({Math.max(1, Math.floor(state.legal * 0.35))})</em></strong></div>
        </div>
        <div className="onfieldCard">
          <small>Bowling</small>
          <div className="onfieldCardRow"><span>{bowler}</span><strong>{Math.min(state.wickets, 2)}/{Math.floor(state.runs * 0.32)} <em>({Math.max(0, Math.floor(state.legal / 6))}.{state.legal % 6})</em></strong></div>
        </div>
      </div>

      <section className="card panelPad">
        <h2 style={{ marginBottom: 12 }}>Ball by ball · {fixture.label}</h2>
        <ol className="feedList">
          {[...state.balls].reverse().slice(0, 12).map(b => (
            <li className="delivery" key={b.seq}>
              <span className="deliveryOv">{b.score.overs}</span>
              <Chip ball={b} />
              <div className="deliveryBody">
                <strong>{b.bowler} to {b.batter}</strong>
                <p>{b.wicket ? 'Wicket! Clean strike on the stumps.' : b.outcome === 'wide' ? 'Wide ball, extra run.' : b.runs === 4 ? 'Driven sharply for four!' : b.runs === 6 ? 'Massive hit over the ropes for six!' : b.runs === 0 ? 'Dot ball, tight line.' : `${b.runs} ${b.runs === 1 ? 'run' : 'runs'}.`}</p>
              </div>
              <div className="deliveryMeta"><b>{b.score.runs}/{b.score.wickets}</b></div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export default function MatchCentre() {
  const [params, setParams] = useSearchParams()
  const activeTab = tabs.find(t => t.id === params.get('view')) || tabs[0]
  const { activeMatchId: activeMatch, setActiveMatchId: setActiveMatch, selectedIntl } = useActiveMatch()
  const [catchUpOpen, setCatchUpOpen] = useState(false)
  const heroRef = useRef(null)
  const { user } = useAuth()
  const { match, balls } = useMatchData()
  const { score: demoScore, team: demoTeam } = useScore()

  return (
    <div className="matchMain">
      <h1 className="sr-only">Krikbuzz Live · Match arena</h1>

      <nav className="matchStrip" aria-label="Live matches">
        <button
          type="button"
          className="fixtureTab"
          aria-pressed={activeMatch === 'demo'}
          onClick={() => setActiveMatch('demo')}
        >
          <span className="fixtureDot" aria-hidden="true" />
          <TeamCrest team={demoTeam} />
          <span>MI <span className="fixtureSep">vs</span> CSK</span>
          <span className="fixtureScore">{demoScore.runs}/{demoScore.wickets} ({demoScore.overs})</span>
        </button>

        {INTL_MATCHES.map(m => (
          <button
            key={m.id}
            type="button"
            className="fixtureTab"
            aria-pressed={activeMatch === m.id}
            onClick={() => setActiveMatch(m.id)}
          >
            <CountryFlag code={m.home.code} size={22} />
            <span>{m.home.code} <span className="fixtureSep">vs</span> {m.away.code}</span>
            <CountryFlag code={m.away.code} size={22} />
          </button>
        ))}
      </nav>

      {selectedIntl ? (
        <IntlMatchView key={selectedIntl.id} fixture={selectedIntl} />
      ) : (
        <>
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
        </>
      )}
    </div>
  )
}
