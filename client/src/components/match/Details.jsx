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

export function Feed({ limit = 320 }) {
  const { balls, match } = useMatchData()
  const events = balls.filter(b => b.gameId === match.gameId).reverse().slice(0, limit)
  if (!events.length) return <p>Waiting for the first delivery…</p>
  return <ol className="scroll">{events.map(b => <li className="delivery" key={b.seq}>
    <span>{b.score.overs}</span><Chip ball={b}/>
    <div><strong>{b.bowler} to {b.batter}</strong>
      <p>{b.commentary || (b.wicket ? 'Wicket' : b.outcome === 'wide' ? 'Wide' : b.outcome === 'noBall' ? 'No-ball' : b.runs + (b.runs === 1 ? ' run' : ' runs'))}</p>
    </div><small>{b.score.runs}/{b.score.wickets}</small>
  </li>)}</ol>
}

export function Scorecard() {
  const { match } = useMatchData()
  return <div className="scroll">{[...match.cards].reverse().map(card =>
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
