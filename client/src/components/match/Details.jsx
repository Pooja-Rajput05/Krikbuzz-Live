import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useMatchData } from '../../context/MatchContext'
import { outcome } from '../../utils/cricket'
import { Chip } from './Score'
import { RunGraph } from './MatchPulse'
import InningsSummary from '../ai/InningsSummary'

export function Commentary({ limit = 320 }) {
  const { balls, match } = useMatchData()
  const lines = balls.filter(b => b.gameId === match.gameId && b.commentary).reverse().slice(0, limit)
  return (
    <section aria-label="AI commentary">
      {!lines.length ? (
        <p style={{ color: 'var(--muted)', padding: '20px 0' }}>Waiting for the first AI line. Follow live scores in Commentary.</p>
      ) : (
        <ol className="feedList">
          {lines.map(b => (
            <li className="delivery" key={b.seq}>
              <span className="deliveryOv">{b.score.overs}</span>
              <Chip ball={b} />
              <div className="deliveryBody">
                <strong>{b.bowler} to {b.batter}</strong>
                <p>{b.commentary}<span className="aiTag">AI</span></p>
              </div>
              <div className="deliveryMeta">
                <b>{b.score.runs}/{b.score.wickets}</b>
                <small>Inn {b.innings}</small>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function ballDescription(b) {
  if (b.commentary) return b.commentary
  if (b.wicket) return 'Wicket! Back to the pavilion.'
  if (b.outcome === 'wide') return 'Wide ball, one extra run.'
  if (b.outcome === 'noBall') return 'No-ball, one extra run.'
  if (b.runs === 4) return 'Four runs to the boundary.'
  if (b.runs === 6) return 'Six! Cleanly struck over the rope.'
  if (b.runs === 0) return 'Dot ball, no run.'
  return `${b.runs} ${b.runs === 1 ? 'run' : 'runs'}.`
}

export function Feed({ limit = 320 }) {
  const { balls, match } = useMatchData()
  const [filter, setFilter] = useState('All')
  const [shownCount, setShownCount] = useState(16)

  const events = useMemo(() => {
    return balls
      .filter(b => {
        if (b.gameId !== match.gameId) return false
        if (filter === 'Wickets') return Boolean(b.wicket)
        if (filter === 'Boundaries') {
          const val = outcome(b)
          return val === 4 || val === 6
        }
        return true
      })
      .reverse()
  }, [balls, match.gameId, filter])

  const overTotals = useMemo(() => {
    const map = new Map()
    for (const b of balls) {
      if (b.gameId !== match.gameId) continue
      const key = `${b.innings}-${b.over}`
      map.set(key, (map.get(key) || 0) + (b.runs || 0))
    }
    return map
  }, [balls, match.gameId])

  const visible = events.slice(0, Math.min(limit, shownCount))

  return (
    <div>
      <div className="row" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        <h2 style={{ fontSize: 17 }}>Ball by ball</h2>
        <div className="feedFilters" style={{ marginBottom: 0 }} role="group" aria-label="Filter deliveries">
          {['All', 'Boundaries', 'Wickets'].map(name => (
            <button
              key={name}
              type="button"
              className="filterPill"
              aria-pressed={filter === name}
              onClick={() => { setFilter(name); setShownCount(16) }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {!visible.length ? (
        <p style={{ padding: '24px 0', color: 'var(--muted)' }}>
          {filter === 'All' ? 'Waiting for the first delivery…' : `No ${filter.toLowerCase()} yet in this match.`}
        </p>
      ) : (
        <ol className="feedList">
          {visible.map(b => {
            const ovRuns = overTotals.get(`${b.innings}-${b.over}`) ?? 0
            return (
              <li key={b.seq}>
                {filter === 'All' && (b.overComplete || b.inningsComplete) && (
                  <div className="overDivider">
                    <b>{b.inningsComplete ? `End of innings ${b.innings}` : `End of over ${b.over}`}</b>
                    <span>{ovRuns} {ovRuns === 1 ? 'run' : 'runs'}</span>
                    <strong>{b.score.runs}/{b.score.wickets}</strong>
                  </div>
                )}
                <div className="delivery">
                  <span className="deliveryOv">{b.score.overs}</span>
                  <Chip ball={b} />
                  <div className="deliveryBody">
                    <strong>{b.bowler} to {b.batter}</strong>
                    <p>
                      {ballDescription(b)}
                      {b.commentary && <span className="aiTag">AI</span>}
                    </p>
                  </div>
                  <div className="deliveryMeta">
                    <b>{b.score.runs}/{b.score.wickets}</b>
                    {b.timestamp && (
                      <time dateTime={b.timestamp}>
                        {new Date(b.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </time>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      )}

      {shownCount < events.length && (
        <button type="button" className="loadMoreBtn" onClick={() => setShownCount(c => c + 16)}>
          Earlier deliveries ({events.length - shownCount} more) <ChevronDown size={15} />
        </button>
      )}
    </div>
  )
}

export function Scorecard() {
  const { match } = useMatchData()
  const [selectedIdx, setSelectedIdx] = useState(null)
  const cards = match.cards || []
  const activeIdx = selectedIdx !== null && cards[selectedIdx] ? selectedIdx : cards.length - 1
  const card = cards[activeIdx]

  if (!card) return <p>Waiting for scorecard…</p>

  return (
    <div className="stack">
      {cards.length > 1 && (
        <div className="feedFilters" role="group" aria-label="Select innings scorecard">
          {cards.map((c, idx) => (
            <button
              key={c.team}
              type="button"
              className="filterPill"
              aria-pressed={activeIdx === idx}
              onClick={() => setSelectedIdx(idx)}
            >
              {c.team} {c.runs}/{c.wickets} ({c.overs})
            </button>
          ))}
        </div>
      )}
      <div className="row">
        <h3>{card.team} · {card.runs}/{card.wickets} ({card.overs} ov)</h3>
        <small>Extras {card.extras}</small>
      </div>
      <div className="tableScroll">
        <table>
          <thead>
            <tr>
              <th>Batting</th>
              <th>R</th>
              <th>B</th>
              <th>4s</th>
              <th>6s</th>
              <th title="Strike rate">SR</th>
            </tr>
          </thead>
          <tbody>
            {card.batting.map((p, i) => {
              const active = !card.finished && (card.striker === i || card.nonStriker === i)
              if (!p.balls && !p.out && !active) return null
              return (
                <tr key={p.name}>
                  <td>
                    <div className="batterCell">
                      <span>{p.name}{!card.finished && card.striker === i ? ' *' : ''}</span>
                      <span className={p.out ? 'outBadge' : 'notOutBadge'}>{p.out ? 'Out' : 'Not out'}</span>
                    </div>
                  </td>
                  <td><b>{p.runs}</b></td>
                  <td>{p.balls}</td>
                  <td>{p.fours}</td>
                  <td>{p.sixes}</td>
                  <td>{p.balls ? ((100 * p.runs) / p.balls).toFixed(1) : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="tableScroll">
        <table>
          <thead>
            <tr>
              <th>Bowling</th>
              <th>Ov</th>
              <th>R</th>
              <th>W</th>
              <th title="Economy rate">Econ</th>
            </tr>
          </thead>
          <tbody>
            {card.bowling.filter(p => p.balls || p.runs).map(p => (
              <tr key={p.name}>
                <td>{p.name}</td>
                <td>{Math.floor(p.balls / 6)}.{p.balls % 6}</td>
                <td>{p.runs}</td>
                <td><b>{p.wickets}</b></td>
                <td>{p.balls ? ((p.runs * 6) / p.balls).toFixed(2) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="tableNote">* On strike · Six legal balls complete an over. Wides and no-balls count as extras.</p>
    </div>
  )
}

export function Insights() {
  const { match, balls } = useMatchData()
  const cards = match.cards || []
  const current = cards.at(-1)
  const allBatters = cards.flatMap(c => c.batting.map(p => ({ ...p, team: c.team })))
  const allBowlers = cards.flatMap(c => c.bowling.map(p => ({ ...p, team: c.team })))

  const totalRuns = cards.reduce((s, c) => s + (c.runs || 0), 0)
  const totalWickets = cards.reduce((s, c) => s + (c.wickets || 0), 0)
  const totalFours = allBatters.reduce((s, p) => s + (p.fours || 0), 0)
  const totalSixes = allBatters.reduce((s, p) => s + (p.sixes || 0), 0)

  const topBatters = [...allBatters].sort((a, b) => b.runs - a.runs).filter(p => p.runs > 0).slice(0, 4)
  const topBowlers = [...allBowlers].sort((a, b) => b.wickets - a.wickets || a.runs - b.runs).filter(p => p.balls > 0).slice(0, 4)
  const maxRuns = Math.max(1, ...topBatters.map(p => p.runs))

  return (
    <div className="stack insightsEnhanced">
      <div className="kpiGrid" aria-label="Match summary stats">
        <div className="kpiCard">
          <small>Match Runs</small>
          <strong>{totalRuns}</strong>
          <span>{cards.length === 2 ? 'Across both innings' : '1st innings'}</span>
        </div>
        <div className="kpiCard">
          <small>Wickets</small>
          <strong>{totalWickets}</strong>
          <span>{current?.overs ?? '0.0'} ov this innings</span>
        </div>
        <div className="kpiCard">
          <small>Boundaries</small>
          <strong>{totalFours + totalSixes}</strong>
          <span>{totalFours} fours · {totalSixes} sixes</span>
        </div>
        <div className="kpiCard">
          <small>Current RR</small>
          <strong>{current?.runRate?.toFixed(2) ?? '—'}</strong>
          <span>{current?.requiredRate != null ? `RRR ${current.requiredRate.toFixed(2)}` : 'Batting first'}</span>
        </div>
      </div>

      <RunGraph match={match} balls={balls} />

      <div className="leadersGrid">
        <section className="leaderCard stack">
          <h3>Top batters</h3>
          {topBatters.length ? topBatters.map(p => (
            <div key={`${p.team}-${p.name}`} className="leaderBarRow">
              <div className="row">
                <strong>{p.name} <small>({p.team})</small></strong>
                <span className="mono"><b>{p.runs}</b> ({p.balls})</span>
              </div>
              <div className="leaderBarTrack">
                <i style={{ width: `${(p.runs / maxRuns) * 100}%` }} />
              </div>
            </div>
          )) : <small>Waiting for runs on the board.</small>}
        </section>

        <section className="leaderCard stack">
          <h3>Top bowlers</h3>
          {topBowlers.length ? topBowlers.map(p => (
            <div key={`${p.team}-${p.name}`} className="bowlerStatRow">
              <div>
                <strong>{p.name}</strong>
                <small style={{ display: 'block' }}>{p.team} · {Math.floor(p.balls / 6)}.{p.balls % 6} ov</small>
              </div>
              <div className="mono" style={{ textAlign: 'right' }}>
                <strong style={{ color: 'var(--brand)', fontSize: 16 }}>{p.wickets}/{p.runs}</strong>
                <small style={{ display: 'block' }}>Econ {((p.runs * 6) / p.balls).toFixed(2)}</small>
              </div>
            </div>
          )) : <small>Waiting for bowling figures.</small>}
        </section>
      </div>

      <InningsSummary embedded />
    </div>
  )
}
