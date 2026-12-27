import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, ChartNoAxesCombined, Clock3, Trophy, X } from 'lucide-react'
import { outcome, resultText } from '../../utils/cricket'
import { Chip } from './Score'

function isExtra(ball) {
  return ball.outcome === 'wide' || ball.outcome === 'noBall'
}

export function OnField({ card, result }) {
  if (!card) return null
  if (card.finished || result) {
    return (
      <div className="onfieldFinishBanner">
        <Trophy size={16} aria-hidden="true" />
        <span>{result ? resultText(result) : `${card.team} innings complete · ${card.runs}/${card.wickets} (${card.overs} ov)`}</span>
      </div>
    )
  }
  const striker = card.batting?.[card.striker]
  const nonStriker = card.batting?.[card.nonStriker]
  const bowlerIdx = Math.floor((card.legalBalls || 0) / 6) % Math.max(1, card.bowling?.length || 1)
  const bowler = card.bowling?.[bowlerIdx]
  const items = [
    striker && { role: 'On strike', name: striker.name, mark: true, stat: `${striker.runs}`, sub: `(${striker.balls})` },
    nonStriker && { role: 'Non-striker', name: nonStriker.name, mark: false, stat: `${nonStriker.runs}`, sub: `(${nonStriker.balls})` },
    bowler && {
      role: 'Bowling',
      name: bowler.name,
      mark: false,
      stat: `${bowler.wickets}/${bowler.runs}`,
      sub: `(${Math.floor(bowler.balls / 6)}.${bowler.balls % 6})`,
    },
  ].filter(Boolean)
  if (!items.length) return null
  return (
    <div className="onfieldGrid" aria-label="On the field">
      {items.map(item => (
        <div className="onfieldCard" key={item.role}>
          <small>{item.role}</small>
          <div className="onfieldCardRow">
            <span>{item.name}{item.mark && <i style={{ color: 'var(--brand)', fontStyle: 'normal' }} aria-label="on strike"> *</i>}</span>
            <strong>{item.stat} <em>{item.sub}</em></strong>
          </div>
        </div>
      ))}
    </div>
  )
}

export function OverExplorer({ gameId, innings, balls, finished, totalOvers = 20 }) {
  const [selectedOver, setSelectedOver] = useState(null)

  const overs = useMemo(() => {
    const map = new Map()
    for (const ball of balls) {
      if (ball.gameId !== gameId || ball.innings !== innings) continue
      const entry = map.get(ball.over) || { over: ball.over, runs: 0, wickets: 0, balls: [] }
      entry.runs += ball.runs || 0
      if (ball.wicket) entry.wickets += 1
      entry.balls.push(ball)
      map.set(ball.over, entry)
    }
    return map
  }, [balls, gameId, innings])

  const maxPlayed = useMemo(() => {
    let max = 0
    for (const key of overs.keys()) if (key > max) max = key
    return max
  }, [overs])

  if (!maxPlayed) return null

  const focusOver = selectedOver && overs.has(selectedOver) ? selectedOver : maxPlayed
  const active = overs.get(focusOver)
  const legalCount = active ? active.balls.filter(b => !isExtra(b)).length : 0
  const peak = Math.max(12, ...Array.from(overs.values(), o => o.runs))

  return (
    <section className="explorerBox" aria-label={`Runs by over, innings ${innings}`}>
      <div className="explorerHead">
        <h2>Runs by over</h2>
        <span className="wicketLegend"><i aria-hidden="true" /> Wicket</span>
      </div>
      <div className="explorerBars" role="group" aria-label="Select an over to inspect deliveries">
        {Array.from({ length: totalOvers }, (_, idx) => {
          const num = idx + 1
          const data = overs.get(num)
          const label = data
            ? `Over ${num}: ${data.runs} ${data.runs === 1 ? 'run' : 'runs'}, ${data.wickets} ${data.wickets === 1 ? 'wicket' : 'wickets'}`
            : `Over ${num}: not started`
          return (
            <div className="explorerCol" key={num}>
              <div className="explorerTrack" aria-hidden="true">
                {data && (
                  <div
                    className={`explorerBar${num === maxPlayed ? ' current' : ''}${num === focusOver ? ' focused' : ''}`}
                    style={{ height: `${Math.max(6, (data.runs / peak) * 100)}%` }}
                  >
                    <b>{data.runs}{data.wickets > 0 && <i />}</b>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="explorerNum"
                disabled={!data}
                aria-label={label}
                title={label}
                aria-pressed={num === focusOver}
                onClick={() => setSelectedOver(prev => (prev === num || num === maxPlayed ? null : num))}
              >
                {num}
              </button>
            </div>
          )
        })}
      </div>
      {active && (
        <div className="explorerStrip">
          <small>{selectedOver ? `Over ${focusOver}` : (finished ? 'Final over' : 'This over')}</small>
          <div className="explorerChips">
            {active.balls.map(b => <Chip key={b.seq} ball={b} />)}
            {!finished && !selectedOver && Array.from({ length: Math.max(0, 6 - legalCount) }, (_, i) => (
              <span className="emptyChip" key={`e-${i}`} aria-hidden="true" />
            ))}
          </div>
          {selectedOver ? (
            <button type="button" className="latestBtn" onClick={() => setSelectedOver(null)}>
              Latest <ArrowRight size={13} />
            </button>
          ) : (
            <strong className="explorerTotal">{active.runs} {active.runs === 1 ? 'run' : 'runs'}</strong>
          )}
        </div>
      )}
    </section>
  )
}

function buildSeries(balls, gameId, innings) {
  let legal = 0
  let runs = 0
  const points = [{ legal, runs, wicket: false }]
  for (const ball of balls) {
    if (ball.gameId !== gameId || ball.innings !== innings) continue
    if (!isExtra(ball)) legal += 1
    runs += ball.runs || 0
    points.push({ legal, runs, wicket: Boolean(ball.wicket) })
  }
  return points
}

export function RunGraph({ match, balls }) {
  const firstCard = match.cards?.[0]
  const currentCard = match.cards?.at(-1)
  const paths = useMemo(() => {
    const list = []
    if (firstCard) {
      list.push({ team: firstCard.team, points: buildSeries(balls, match.gameId, 1), primary: true })
    }
    if (match.cards?.length > 1 && currentCard) {
      list.push({ team: currentCard.team, points: buildSeries(balls, match.gameId, 2), primary: false })
    }
    return list
  }, [balls, match.gameId, match.cards?.length, firstCard, currentCard])

  const hasData = paths.some(p => p.points.length > 1)
  if (!hasData) return null

  const maxLegal = 120
  const peakRuns = Math.max(20, ...paths.map(p => Math.ceil((p.points.at(-1)?.runs || 0) / 20) * 20))
  const x = l => 40 + (l * 496) / maxLegal
  const y = r => 168 - (r * 144) / peakRuns

  let comparison = null
  if (paths.length === 2 && currentCard) {
    const targetLegal = paths[1].points.at(-1)?.legal || 0
    const atPar = paths[0].points.findLast(p => p.legal <= targetLegal)
    if (atPar && targetLegal > 0) {
      const diff = (paths[1].points.at(-1)?.runs || 0) - atPar.runs
      comparison = diff === 0
        ? `After ${currentCard.overs} overs, ${paths[1].team} are level with ${paths[0].team}.`
        : `After ${currentCard.overs} overs, ${paths[1].team} are ${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'run' : 'runs'} ${diff > 0 ? 'ahead of' : 'behind'} ${paths[0].team} at the same stage.`
    }
  }

  return (
    <section className="runGraph" aria-label="Run progression">
      <div className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
        <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ChartNoAxesCombined size={19} style={{ width: 19, height: 19, color: 'var(--brand)', flex: 'none' }} aria-hidden="true" />
          Run progression
        </h3>
        <div className="graphLegend">
          {paths.map(p => (
            <span key={p.team}>
              <i className={p.primary ? 'leg1' : 'leg2'} aria-hidden="true" />
              <strong>{p.team}</strong> {p.points.at(-1)?.runs ?? 0}
            </span>
          ))}
          <span style={{ color: 'var(--danger)' }}>
            <i style={{ background: 'var(--danger)', borderRadius: '50%' }} aria-hidden="true" />
            Wicket
          </span>
        </div>
      </div>
      <svg
        className="runGraphSvg"
        viewBox="0 0 560 205"
        role="img"
        aria-label={`Run progression chart: ${paths.map(p => `${p.team} ${p.points.at(-1)?.runs ?? 0} runs`).join(', ')}`}
      >
        <defs>
          <linearGradient id="areaGrad1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c7f62" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0c7f62" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="areaGrad2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map(i => {
          const val = Math.round((peakRuns * i) / 4)
          return (
            <g key={i}>
              <text x="34" y={y(val) + 4} textAnchor="end">{val}</text>
              <line x1="42" y1={y(val)} x2="538" y2={y(val)} stroke="var(--line)" strokeWidth="1" strokeDasharray={i ? '4 4' : undefined} />
            </g>
          )
        })}
        {[0, 5, 10, 15, 20].map(ov => (
          <text key={ov} x={x(ov * 6)} y="192" textAnchor="middle">{ov} ov</text>
        ))}
        {paths.map(p => {
          const stroke = p.primary ? '#0c7f62' : '#d97706'
          const fill = p.primary ? 'url(#areaGrad1)' : 'url(#areaGrad2)'
          const lastPt = p.points.at(-1)
          const polyPts = p.points.map(pt => `${x(pt.legal)},${y(pt.runs)}`).join(' ')
          const areaPts = `${x(p.points[0].legal)},168 ${polyPts} ${x(lastPt.legal)},168`
          return (
            <g key={p.team}>
              <polygon points={areaPts} fill={fill} />
              <polyline
                fill="none"
                stroke={stroke}
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyPts}
              />
              {p.points.map((pt, idx) => pt.wicket ? (
                <circle key={idx} cx={x(pt.legal)} cy={y(pt.runs)} r="5" fill="#dc2626" stroke="#ffffff" strokeWidth="2">
                  <title>{p.team} wicket at {pt.runs} runs</title>
                </circle>
              ) : null)}
              {lastPt && (
                <circle cx={x(lastPt.legal)} cy={y(lastPt.runs)} r="5.5" fill={lastPt.wicket ? '#dc2626' : stroke} stroke="#ffffff" strokeWidth="2" />
              )}
            </g>
          )
        })}
      </svg>
      {comparison && <p className="parNote">{comparison}</p>}
    </section>
  )
}

export function RecentOversCard({ balls, gameId, innings, team }) {
  const overs = useMemo(() => {
    const map = new Map()
    for (const ball of balls) {
      if (ball.gameId !== gameId || ball.innings !== innings) continue
      if (!ball.overComplete && !ball.inningsComplete) {
        const current = map.get(ball.over) || { over: ball.over, runs: 0, balls: [], complete: false }
        current.runs += ball.runs || 0
        current.balls.push(ball)
        map.set(ball.over, current)
        continue
      }
      const current = map.get(ball.over) || { over: ball.over, runs: 0, balls: [], complete: true }
      current.runs += ball.runs || 0
      current.balls.push(ball)
      current.complete = true
      map.set(ball.over, current)
    }
    return Array.from(map.values()).filter(o => o.complete).slice(-3).reverse()
  }, [balls, gameId, innings])

  if (!overs.length) return null
  return (
    <section className="panel stack recentOversCard" aria-label="Recent completed overs">
      <h2>{team} · Recent overs</h2>
      {overs.map(o => (
        <div className="recentOverRow" key={o.over}>
          <small>Ov {o.over}</small>
          <div className="recentOverChips">
            {o.balls.map(b => <Chip key={b.seq} ball={b} />)}
          </div>
          <b>{o.runs} {o.runs === 1 ? 'run' : 'runs'}</b>
        </div>
      ))}
    </section>
  )
}

export function CatchUpModal({ open, onClose, balls, gameId }) {
  const dialogRef = useRef(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleCancel = e => {
      e.preventDefault()
      onClose()
    }
    dialog.addEventListener('cancel', handleCancel)
    return () => dialog.removeEventListener('cancel', handleCancel)
  }, [onClose])

  const windowBalls = useMemo(
    () => balls.filter(b => b.gameId === gameId).slice(-12),
    [balls, gameId]
  )
  const totalRuns = windowBalls.reduce((sum, b) => sum + (b.runs || 0), 0)
  const wickets = windowBalls.filter(b => b.wicket).length
  const boundaries = windowBalls.filter(b => outcome(b) === 4 || outcome(b) === 6).length
  const keyMoments = windowBalls.filter(b => b.wicket || outcome(b) === 4 || outcome(b) === 6).reverse()

  return (
    <dialog
      ref={dialogRef}
      className="catchDialog"
      aria-label="Catch up on recent deliveries"
      onClick={e => { if (e.target === dialogRef.current) onClose() }}
    >
      <div className="catchInner stack">
        <div className="row">
          <h2><Clock3 size={19} aria-hidden="true" /> Quick catch-up</h2>
          <button type="button" className="round closeBtn" onClick={onClose} aria-label="Close catch-up">
            <X size={18} />
          </button>
        </div>
        {!windowBalls.length ? (
          <p>Waiting for the first delivery of this game…</p>
        ) : (
          <>
            <div className="catchStats">
              <div><small>Last balls</small><b>{windowBalls.length}</b></div>
              <div><small>Runs</small><b>{totalRuns}</b></div>
              <div><small>Wickets</small><b>{wickets}</b></div>
              <div><small>Boundaries</small><b>{boundaries}</b></div>
            </div>
            <div className="catchChips">
              {windowBalls.map(b => <Chip key={b.seq} ball={b} />)}
            </div>
            {keyMoments.length > 0 ? (
              <div className="catchMoments stack">
                <small>Key moments</small>
                {keyMoments.map(b => (
                  <div className="momentRow" key={b.seq}>
                    <Chip ball={b} />
                    <div>
                      <strong>{b.score.overs} ov · {b.bowler} to {b.batter}</strong>
                      <p>{b.commentary || (b.wicket ? 'Wicket!' : `${b.runs} runs`)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Quiet spell — no boundaries or wickets in the last {windowBalls.length} deliveries.</p>
            )}
          </>
        )}
      </div>
    </dialog>
  )
}
