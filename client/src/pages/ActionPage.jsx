import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Radio, ChevronRight, Trophy, Target, Check, Sparkles, ArrowUp, MessagesSquare, Send } from 'lucide-react'
import { useMatchData } from '../context/MatchContext'
import { useActiveMatch } from '../context/ActiveMatchContext'
import { useAuth } from '../context/AuthContext'
import { CompactScore, Chip } from '../components/match/Score'
import { CountryFlag } from '../components/common/CountryFlag'
import { useIntlPreview } from '../data/intlMatches'
import Predict from '../components/predictions/Predict'
import Ask from '../components/ai/Ask'
import Chat from '../components/chat/Chat'

function LiveContext() {
  const { match, balls } = useMatchData()
  const card = match.cards?.at(-1)
  if (!card) return null
  const striker = card.batting?.[card.striker]
  const nonStriker = card.batting?.[card.nonStriker]
  const bowlerIdx = Math.floor((card.legalBalls || 0) / 6) % Math.max(1, card.bowling?.length || 1)
  const bowler = card.bowling?.[bowlerIdx]

  const overs = (() => {
    const map = new Map()
    for (const b of balls) {
      if (b.gameId !== match.gameId || b.innings !== match.innings) continue
      const entry = map.get(b.over) || { over: b.over, runs: 0, balls: [], done: false }
      entry.runs += b.runs || 0
      entry.balls.push(b)
      if (b.overComplete || b.inningsComplete) entry.done = true
      map.set(b.over, entry)
    }
    return Array.from(map.values()).filter(o => o.done).slice(-3).reverse()
  })()

  return (
    <div className="contextStack">
      <div className="card">
        <Link className="contextLink" to="/">
          <Radio size={18} aria-hidden="true" />
          Live match
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
        <div className="contextBody">
          {striker && (
            <div className="contextRow">
              <div><small>On strike</small><div><strong>{striker.name} *</strong></div></div>
              <strong>{striker.runs} <small>({striker.balls})</small></strong>
            </div>
          )}
          {nonStriker && (
            <div className="contextRow">
              <div><small>Non-striker</small><div><strong>{nonStriker.name}</strong></div></div>
              <strong>{nonStriker.runs} <small>({nonStriker.balls})</small></strong>
            </div>
          )}
          {bowler && (
            <div className="contextRow">
              <div><small>Bowling</small><div><strong>{bowler.name}</strong></div></div>
              <strong>{bowler.wickets}/{bowler.runs} <small>({Math.floor(bowler.balls / 6)}.{bowler.balls % 6})</small></strong>
            </div>
          )}
        </div>
      </div>

      {overs.length > 0 && (
        <div className="card panelPad">
          <h3 style={{ marginBottom: 8 }}>{card.team} · Recent overs</h3>
          {overs.map(o => (
            <div className="recentOverRow" key={o.over}>
              <small>Ov {o.over}</small>
              <div className="recentOverChips">
                {o.balls.map(b => <Chip key={b.seq} ball={b} />)}
              </div>
              <b>{o.runs} {o.runs === 1 ? 'run' : 'runs'}</b>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function StandingsPreview() {
  const { match, board } = useMatchData()
  const { user } = useAuth()
  const rows = board?.gameId === match.gameId ? board.leaderboard : []
  return (
    <div className="card panelPad stack">
      <div className="row">
        <h3><Trophy size={17} aria-hidden="true" /> Leaderboard</h3>
        <Link to="/leaderboard" style={{ fontSize: 13.5 }}>View all →</Link>
      </div>
      {rows.length ? rows.slice(0, 3).map(r => (
        <div key={r.userId} className="leaderRow" style={{ padding: '10px 0' }}>
          <span className={'place place' + r.rank}>{r.rank}</span>
          <strong style={{ flex: 1 }}>{r.name}{r.userId === user?.id ? ' (you)' : ''}</strong>
          <b>{r.points} pts</b>
        </div>
      )) : (
        <small>Make a prediction to get on the board after the over ends.</small>
      )}
    </div>
  )
}

function IntlActionView({ mode, fixture }) {
  const state = useIntlPreview(fixture)
  const [pick, setPick] = useState(null)
  const [question, setQuestion] = useState('')
  const [qa, setQa] = useState([])
  const [chatMsg, setChatMsg] = useState('')
  const [chatLog, setChatLog] = useState([])

  if (!state) return null
  const ov = `${Math.floor(state.legal / 6)}.${state.legal % 6}`
  const nextOv = Math.min(20, Math.floor(state.legal / 6) + 2)
  const rr = state.legal ? ((state.runs * 6) / state.legal).toFixed(2) : '0.00'
  const ballsLeft = Math.max(0, 120 - state.legal)
  const target = fixture.first ? fixture.first.runs + 1 : null
  const need = target ? Math.max(0, target - state.runs) : null
  const rrr = target && ballsLeft > 0 ? ((need * 6) / ballsLeft).toFixed(2) : null
  const lastBall = state.balls.at(-1)
  const eq = target ? `${fixture.home.name} need ${need} runs from ${ballsLeft} balls` : `${fixture.home.name} batting first · ${ballsLeft} balls left`
  const striker = fixture.home.batters[state.wickets % fixture.home.batters.length]
  const bowler = fixture.bowlers[Math.floor(state.legal / 6) % fixture.bowlers.length]

  function answerIntl(q) {
    const t = q.toLowerCase()
    if (t.includes('six')) return `${fixture.label}: ${state.balls.filter(b => b.runs === 6).length} sixes so far.`
    if (t.includes('four')) return `${fixture.label}: ${state.balls.filter(b => b.runs === 4).length} fours so far.`
    if (t.includes('required') || t.includes('rrr')) return rrr ? `Required run rate for ${fixture.home.name}: ${rrr}.` : 'No chase in progress.'
    if (t.includes('run rate') || t.includes('crr')) return `Current run rate: ${rr}.`
    if (t.includes('top') || t.includes('scorer')) return `${striker} is currently leading at the crease for ${fixture.home.name}.`
    if (t.includes('over')) {
      const prev = Math.max(1, Math.floor(state.legal / 6))
      const runs = state.balls.filter(b => b.over === prev).reduce((s, b) => s + (b.runs || 0), 0)
      return `Over ${prev} produced ${runs} runs.`
    }
    return `${fixture.home.name} ${state.runs}/${state.wickets} (${ov} ov). ${eq}.`
  }

  function submitAsk(q) {
    const text = (q || question).trim()
    if (!text) return
    setQa(prev => [...prev.slice(-15), { q: text, a: answerIntl(text), id: Date.now() }])
    setQuestion('')
  }

  function submitChat(e) {
    e.preventDefault()
    if (!chatMsg.trim()) return
    setChatLog(prev => [...prev, { id: Date.now(), text: chatMsg.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }])
    setChatMsg('')
  }

  return (
    <div>
      <div className="compactBarWrap">
        <Link className="compactBar" to="/">
          <span className="compactScoreMain">
            <CountryFlag code={fixture.home.code} size={24} />
            <strong>{fixture.home.name} {state.runs}/{state.wickets}</strong>
            <span className="mono" style={{ fontSize: 13.5, color: '#a7c4bc' }}>({ov} ov)</span>
          </span>
          <span className="compactEq">{eq}</span>
          <span className="compactRight">
            {lastBall && <><span>Last ball</span><Chip ball={lastBall} /></>}
            <span>Match →</span>
          </span>
        </Link>
      </div>

      <div className="actionGrid">
        <div>
          {mode === 'predict' && (
            <section className="card">
              <div className="predictBanner">
                <div className="row">
                  <h2><Target size={22} />Call the next over · {fixture.label}</h2>
                  <span className="pointsPill">SIMULATED</span>
                </div>
                <p className="predictQuestion">
                  How many runs will <strong>{fixture.home.name}</strong> score in <strong>over {nextOv}</strong>?
                </p>
              </div>
              <div className="predictBody">
                <div className="choices">
                  {[{ id: '0-5', label: '0–5', hint: 'Tight over' }, { id: '6-10', label: '6–10', hint: 'Steady over' }, { id: '11+', label: '11+', hint: 'Big over' }].map(b => (
                    <button key={b.id} type="button" className={pick === b.id ? 'selected' : ''} onClick={() => setPick(b.id)}>
                      <span>{pick === b.id && <Check size={15} style={{ display: 'inline', marginRight: 4 }} />}{b.label}</span>
                      <small style={{ color: pick === b.id ? '#d1fae5' : 'var(--muted)' }}>{b.hint}</small>
                    </button>
                  ))}
                </div>
                <div className="predictStatus" role="status">
                  {pick ? `Locked · ${pick.replace('-', '–')} runs for ${fixture.home.name} over ${nextOv}` : `Pick a range for ${fixture.home.name} over ${nextOv}.`}
                </div>
              </div>
            </section>
          )}

          {mode === 'ask' && (
            <section className="card convoCard">
              <div className="convoHead">
                <Sparkles />
                <div>
                  <h2>Ask · {fixture.label}</h2>
                  <p>Live stats grounded in {fixture.home.name} vs {fixture.away.name}</p>
                </div>
              </div>
              <div className="convoStream">
                {!qa.length ? (
                  <div className="convoEmpty">
                    <Sparkles />
                    <h3>Ask about {fixture.label}</h3>
                    <p>Check score, run rate, sixes, or the previous over.</p>
                  </div>
                ) : qa.map(item => (
                  <div key={item.id}>
                    <div className="bubble mine">{item.q}</div>
                    <div className="aiReply"><Sparkles /><div><strong>Krikbuzz AI</strong><p>{item.a}</p></div></div>
                  </div>
                ))}
              </div>
              <div className="promptGrid">
                {['Who is the top scorer?', 'How many sixes?', "What's the run rate?", 'Runs in the previous over?'].map(q => (
                  <button key={q} type="button" onClick={() => submitAsk(q)}>{q}</button>
                ))}
              </div>
              <div className="composerBox">
                <form className="composerForm" onSubmit={e => { e.preventDefault(); submitAsk() }}>
                  <input placeholder={`Ask about ${fixture.label}…`} value={question} onChange={e => setQuestion(e.target.value)} />
                  <button className="primary" aria-label="Ask"><ArrowUp size={18} /></button>
                </form>
              </div>
            </section>
          )}

          {mode === 'chat' && (
            <section className="card convoCard">
              <div className="convoHead">
                <MessagesSquare />
                <div>
                  <h2>Fan chat · {fixture.label}</h2>
                  <p>Match thread for {fixture.home.name} vs {fixture.away.name}</p>
                </div>
              </div>
              <div className="convoStream">
                {!chatLog.length ? (
                  <div className="convoEmpty">
                    <MessagesSquare />
                    <h3>Cheer for {fixture.home.name} or {fixture.away.name}</h3>
                    <p>Start the match discussion below.</p>
                  </div>
                ) : chatLog.map(m => (
                  <div key={m.id} className="fanLine outgoing">
                    <div style={{ maxWidth: '80%' }}>
                      <div className="byline"><strong>You</strong><time>{m.time}</time><Check size={14} /></div>
                      <div className="bubble mine">{m.text}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="composerBox">
                <form className="composerForm" onSubmit={submitChat}>
                  <input placeholder={`Message ${fixture.label} fans…`} value={chatMsg} onChange={e => setChatMsg(e.target.value)} />
                  <button className="primary" aria-label="Send"><Send size={17} /></button>
                </form>
              </div>
            </section>
          )}
        </div>

        <div className="contextStack">
          <div className="card">
            <Link className="contextLink" to="/">
              <CountryFlag code={fixture.home.code} size={22} />
              <span>{fixture.label}</span>
              <ChevronRight size={16} />
            </Link>
            <div className="contextBody">
              <div className="contextRow"><div><small>On strike</small><div><strong>{striker} *</strong></div></div><strong>{Math.floor(state.runs * 0.48)}</strong></div>
              <div className="contextRow"><div><small>Bowling</small><div><strong>{bowler}</strong></div></div><strong>{Math.min(state.wickets, 2)}/{Math.floor(state.runs * 0.32)}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ActionPage({ mode }) {
  const { user } = useAuth()
  const { match } = useMatchData()
  const { selectedIntl } = useActiveMatch()

  if (selectedIntl) return <IntlActionView mode={mode} fixture={selectedIntl} />

  return (
    <div>
      <CompactScore alwaysShow />
      <div className="actionGrid">
        <div>
          {mode === 'predict' && <Predict key={user?.id} />}
          {mode === 'ask' && <Ask key={match.gameId} />}
          {mode === 'chat' && <Chat />}
        </div>
        <div className="contextStack">
          <LiveContext />
          {mode === 'predict' && <StandingsPreview />}
        </div>
      </div>
    </div>
  )
}
