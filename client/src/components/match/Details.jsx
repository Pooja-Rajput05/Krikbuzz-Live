import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMatchData } from '../../context/MatchContext'
import { Chip } from './Score'

export function Commentary({limit = 320}) {
  const { balls, match } = useMatchData()
  const lines = balls.filter(b => b.gameId === match.gameId && b.commentary).reverse().slice(0, limit)
  return <section className="commentary" aria-label="AI commentary">
    {limit === 320 && <div className="row"><h2>AI commentary</h2><small>Ball by ball</small></div>}
    {!lines.length ? <p>Waiting for the first AI line. Follow live scores in the feed.</p> :
      <ol className="scroll">{lines.map(b => <li key={b.seq}>
        <Chip ball={b}/>
        <div><div className="row"><strong>{b.bowler} to {b.batter}</strong><small>Innings {b.innings} · {b.score.overs} ov</small></div>
        <p>{b.commentary}</p></div>
      </li>)}</ol>}
  </section>
}

const filters = {
  All: () => true,
  Boundaries: ball => ball.outcome === 4 || ball.outcome === 6,
  Wickets: ball => ball.wicket,
  Extras: ball => !ball.legal
}

export function Feed({ limit }) {
  const { balls, match } = useMatchData()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('All')
  const events = balls.filter(b => b.gameId === match.gameId)
  if (limit) return <Deliveries events={events.slice(-limit).reverse()}/>
  const groups = new Map()
  for (const ball of events) {
    const key = ball.innings + '-' + ball.over
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(ball)
  }
  const requested = params.get('innings') + '-' + params.get('over')
  const selected = Number(params.get('game')) === match.gameId && groups.get(requested)
  const shown = (selected || events).filter(filters[filter]).reverse()
  function choose(value) {
    const [innings, over] = value.split('-')
    setFilter('All')
    setParams(value ? {view:'feed', game:String(match.gameId), innings, over} : {view:'feed'}, {preventScrollReset:true})
  }
  return <div className="review">
    <div className="reviewTools">
      <select aria-label="Review an over" value={selected ? requested : ''} onChange={e => choose(e.target.value)}>
        <option value="">All overs</option>
        {Array.from(groups, ([key, list]) =>
          <option key={key} value={key}>{list[0].innings === 1 ? 'Mumbai' : 'Chennai'} · Over {list[0].over}</option>).reverse()}
      </select>
      <div role="group" aria-label="Filter deliveries">{Object.keys(filters).map(name =>
        <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>)}</div>
    </div>
    {selected && <div className="overReview">
      <div className="row"><strong>{selected.reduce((total,b) => total + b.runs,0)} runs · {selected.filter(b => b.wicket).length} wkts</strong>
        <button onClick={() => choose('')}>Back to live</button></div>
      <div className="overBalls">{selected.map(b => <Chip key={b.seq} ball={b}/>)}</div>
      <p>First to last · {selected.at(-1).overComplete || selected.at(-1).inningsComplete ? 'Complete' : 'In progress'}</p>
    </div>}
    <Deliveries key={requested+filter} events={shown} empty={events.length ? 'No deliveries match this filter yet.' : undefined}/>
  </div>
}

function Deliveries({events, empty = 'Waiting for the first delivery…'}) {
  if (!events.length) return <p>{empty}</p>
  return <ol className="scroll">{events.map(b => <li className="delivery" key={b.seq}>
    <span>{b.score.overs}</span><Chip ball={b}/>
    <div><strong>{b.bowler} to {b.batter}</strong>
      <p>{b.commentary || (b.wicket ? 'Wicket' : b.outcome === 'wide' ? 'Wide' : b.outcome === 'noBall' ? 'No-ball' : b.runs + (b.runs === 1 ? ' run' : ' runs'))}</p>
    </div><small>{b.score.runs}/{b.score.wickets}</small>
  </li>)}</ol>
}

function Comparison({cards}) {
  const metrics = [
    ['Fours', c => c.batting.reduce((n,p) => n+p.fours,0)],
    ['Sixes', c => c.batting.reduce((n,p) => n+p.sixes,0)],
    ['Extras', c => c.extras],
    ['Run rate', c => Number(c.runRate || 0).toFixed(2)]
  ]
  return <section className="comparison">
    <div className="row">{cards.map(c => <div key={c.team}><small>{c.team} · {c.overs} ov</small>
      <strong>{c.runs}/{c.wickets}</strong></div>)}</div>
    {metrics.map(([name, value]) => {
      const [a,b] = cards.map(value)
      const peak = Math.max(1,a,b)
      return <div className="metric" key={name}>
        <b>{a}</b><div><i style={{width:a*100/peak+'%'}}/></div>
        <span>{name}</span>
        <div><i style={{width:b*100/peak+'%'}}/></div><b>{b}</b>
      </div>
    })}
  </section>
}

export function Scorecard() {
  const { match } = useMatchData()
  return <div className="scroll">{match.cards.length === 2 && <Comparison cards={match.cards}/>}{[...match.cards].reverse().map(card =>
    <section key={card.team} className="stack">
      <h3>{card.team} · {card.runs}/{card.wickets} ({card.overs})</h3>
      <table><thead><tr><th>Batting</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th title="Strike rate">SR</th></tr></thead>
        <tbody>{card.batting.map((p,i) => <tr key={p.name}>
          <td>{p.name} {p.out ? '· out' : !card.finished && card.striker === i ? '*' : ''}</td>
          <td>{p.runs}</td><td>{p.balls}</td><td>{p.fours}</td><td>{p.sixes}</td><td>{p.balls ? (100*p.runs/p.balls).toFixed(1) : "—"}</td>
        </tr>)}</tbody></table>
      <p>Extras {card.extras} · * On strike</p>
      <table><thead><tr><th>Bowling</th><th>Ov</th><th>R</th><th>W</th></tr></thead>
        <tbody>{card.bowling.map(p => <tr key={p.name}><td>{p.name}</td>
          <td>{Math.floor(p.balls/6)}.{p.balls%6}</td><td>{p.runs}</td><td>{p.wickets}</td></tr>)}</tbody>
      </table>
    </section>)}</div>
}
