import { Link } from 'react-router-dom'
import { Activity, ArrowDown, ArrowRight, ArrowUpRight, Target, MessagesSquare, Mic, BellRing, WifiOff, Trophy } from 'lucide-react'
import { useScore, Chip } from '../components/match/Score'
import { useMatchData } from '../context/MatchContext'
import { Feed, Commentary } from '../components/match/Details'
import { resultText } from '../utils/cricket'

function Features() {
  return <section id="features" className="features reveal">
    <small className="eyebrow">Fan zone</small>
    <h2>Get in <i>the game.</i></h2>
    <div className="tools">
      <Link className="playbook" to="/match#predict">
        <Target/><h3>Call the next over</h3>
        <p>Choose a range before the over starts. An exact pick earns 10 points.</p>
        <div className="ranges"><span>0–5</span><span>6–10</span><span>11+</span></div>
        <b>Make a prediction <ArrowRight/></b>
      </Link>
      <Link className="askbook" to="/match?view=ask#views">
        <Mic/><h3>Ask the match</h3>
        <p>Ask by text or voice. Get answers from this match’s scorecard.</p>
        <div className="voice" aria-hidden="true">{Array.from({length:37},(_,i) =>
          <span key={i} style={{height: 5 + Math.abs(Math.cos(i * .7) * Math.sin(i * .25)) * 40 + 'px'}}/>)}</div>
        <b>Ask a question <ArrowRight/></b>
      </Link>
      <div className="sideplays">
        <Link to="/match?view=chat#views"><MessagesSquare/><div><h3>Fan chat</h3><p>React together as the game unfolds.</p></div><ArrowUpRight/></Link>
        <Link to="/leaderboard"><Trophy/><div><h3>Fan rankings</h3><p>See where your predictions stand.</p></div><ArrowUpRight/></Link>
      </div>
    </div>
    <div className="extras">
      <div><BellRing/><p><strong>Wicket alerts</strong> Turn on the bell in the match centre.</p></div>
      <div><WifiOff/><p><strong>Offline scorecard</strong> See your last saved score without a connection.</p></div>
    </div>
  </section>
}

function OverChart({gameId, innings}) {
  const { balls } = useMatchData()
  const totals = new Map()
  for (const ball of balls) {
    if (ball.gameId !== gameId || ball.innings !== innings) continue
    totals.set(ball.over, (totals.get(ball.over) || 0) + ball.runs)
  }
  if (!totals.size) return null
  const peak = Math.max(12, ...totals.values())
  return <div className="overChart">
    <div className="row"><strong>Runs per over</strong><span>Choose a bar to review play</span></div>
    <ol aria-label="Runs by over">{Array.from({length:20}, (_,i) => {
      const runs = totals.get(i+1)
      const label = 'Over '+(i+1)+' · '+runs+' runs'
      return <li key={i}>{runs == null ? <div className="unplayed"/> :
        <Link aria-label={label} title={label} to={'/match?view=feed&game='+gameId+'&innings='+innings+'&over='+(i+1)+'#views'}>
          <b>{runs}</b>
          <div><i className={i+1 === totals.size ? 'newest' : ''} style={{height:100*runs/peak+'%'}}/></div>
        </Link>}
      </li>
    })}</ol>
    <div className="row"><span>1</span><span>5</span><span>10</span><span>15</span><span>20</span></div>
  </div>
}

export default function Home() {
  const { team, score, result, latest, status, recent } = useScore()
  const { match } = useMatchData()
  const opponent = team === 'Mumbai' ? 'Chennai' : 'Mumbai'
  const card = match.cards.at(-1)
  const players = card.batting.filter((p,i) => card.finished ? p.balls : [card.striker,card.nonStriker].includes(i))
  const pair = card.finished ? players.sort((a,b) => b.runs - a.runs).slice(0,2) : players
  return <article className="edition">
    <section className="cover">
      <figure><img src="/images/stadium.webp" width="2172" height="724" fetchPriority="high" alt=""/></figure>
      <div className="intro">
        <div className="kicker"><small className="live">{status === 'Connected' ? 'Live' : status}</small>
          <small>T20 simulator · Innings {latest.innings}</small></div>
        <h1>{team} <i>v</i> {opponent}</h1>
        <div className="matchLine" aria-live="polite" aria-atomic="true">
          <span className="sr-only">{team} batting</span>
          <b key={latest.seq}>{score.runs}/{score.wickets}</b>
          <span>{score.overs} ov</span>
        </div>
        <p>{result ? resultText(result) : <>{team} batting · CRR {score.runRate?.toFixed(2) ?? '—'}
          {score.target != null && <> · Target {score.target}</>}</>}</p>
        <div className="heroLinks"><Link className="primary" to="/match">Open match centre <ArrowRight/></Link>
          <Link className="down" to="/#latest">Latest deliveries <ArrowDown/></Link></div>
      </div>
      <div className="stripBalls"><small>Last six</small><div>{recent.length ? recent.map(b => <Chip key={b.seq} ball={b}/>) : 'Waiting for play'}</div></div>
    </section>
    <div id="latest" className="desk">
      <section className="scoresheet">
        <div className="row"><h2><Activity/>Ball by ball</h2>
          <Link className="textlink" to="/match?view=feed#views">Full feed <ArrowRight/></Link>
        </div>
        <Feed limit={3}/>
        <OverChart gameId={latest.gameId} innings={latest.innings}/>
      </section>
      <section className="onAir">
        <div className="row"><h2><Mic/> AI commentary</h2>
          <Link className="textlink" to="/match?view=commentary#views">Full commentary <ArrowRight/></Link>
        </div>
        <Commentary limit={1}/>
      </section>
      <section className="batters">
        <div className="row"><h2>{card.finished ? 'Top scorers' : 'At the crease'}</h2>
          <Link className="textlink" to="/match?view=scorecard#views">Scorecard <ArrowUpRight/></Link>
        </div>
        <table>
          <thead><tr><th>{card.team}</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th title="Strike rate">SR</th></tr></thead>
          <tbody>{pair.map(p => <tr key={p.name}>
            <th scope="row">{p.name}{!card.finished && card.batting[card.striker] === p && <span aria-label="on strike"> *</span>}</th>
            <td><b>{p.runs}</b></td><td>{p.balls}</td><td>{p.fours}</td><td>{p.sixes}</td>
            <td>{p.balls ? (p.runs*100/p.balls).toFixed(1) : '—'}</td>
          </tr>)}</tbody>
        </table>
      </section>
    </div>
    <Features/>
  </article>
}
