import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Target, MessagesSquare, Mic, BellRing, WifiOff, Trophy } from 'lucide-react'
import { useScore, Chip } from '../components/match/Score'
import { useMatchData } from '../context/MatchContext'
import { Feed } from '../components/match/Details'
import { resultText } from '../utils/cricket'

function Features() {
  return <section id="features" className="features reveal">
    <small className="eyebrow">Fan guide</small>
    <h2>More than <i>the score.</i></h2>
    <div className="tools">
      <Link className="playbook" to="/match#predict">
        <Target/><h3>Call the next over</h3>
        <p>Pick a run range before the first ball. Earn 10 points for a perfect call or 3 for a neighbouring range.</p>
        <div className="ranges"><span>0–5</span><span>6–10</span><span>11+</span></div>
        <b>Make a prediction <ArrowRight/></b>
      </Link>
      <Link className="askbook" to="/match?view=ask#views">
        <Mic/><h3>Ask the match</h3>
        <p>Type a question or use your voice on supported browsers. Answers come from the match scorebook.</p>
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
      <div><BellRing/><p><strong>Wicket alerts</strong> Sign in and switch on the bell in supported browsers.</p></div>
      <div><WifiOff/><p><strong>Offline scorecard</strong> Revisit the last saved score when your connection drops.</p></div>
    </div>
  </section>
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
      <figure><img src="/images/cover.webp" width="1254" height="1254" fetchPriority="high" alt="A batter driving through the covers in the late afternoon light"/></figure>
      <div className="intro">
        <div className="kicker"><small className="live">{status === 'Connected' ? 'Live' : status}</small>
          <small>T20 simulator</small></div>
        <h1>Every ball.<br/><i>Every roar.</i></h1>
        <p>Follow the action, call the next over and join the conversation with fans across the stands.</p>
        <div className="heroLinks"><Link className="primary" to="/match">Open match centre <ArrowRight/></Link>
          <Link className="down" to="/#latest">Latest deliveries <ArrowDown/></Link></div>
      </div>
    </section>
    <section className="scorestrip" aria-label="Live match snapshot">
      <div className="fixture"><small>Innings {latest.innings} · T20</small><strong>{team} <i>v</i> {opponent}</strong></div>
      <div className="numbers" aria-live="polite" aria-atomic="true">
        <b key={latest.seq}>{score.runs}/{score.wickets}</b>
        <span><small>Overs</small>{score.overs}</span>
        <span><small>{score.target ? 'Target' : 'Run rate'}</small>{score.target ?? score.runRate?.toFixed(2) ?? '—'}</span>
      </div>
      <div className="stripBalls"><small>Last six</small><div>{recent.length ? recent.map(b => <Chip key={b.seq} ball={b}/>) : 'Waiting for play'}</div></div>
      <Link to="/match?view=scorecard#views" aria-label="View full scorecard"><ArrowUpRight/></Link>
      {result && <strong>{resultText(result)}</strong>}
    </section>
    <section id="latest" className="latest reveal">
      <div><small className="eyebrow">Ball by ball</small><h2>From the <i>middle.</i></h2>
        <Link className="textlink" to="/match">Full commentary <ArrowRight/></Link>
      </div>
      <Feed limit={3}/>
    </section>
    <section className="crease reveal">
      <div><small>{card.team} · Batting</small><h2>{card.finished ? 'Top scorers' : 'At the crease'}</h2></div>
      {pair.map(p => <div key={p.name}><small>{p.name}{!card.finished && card.batting[card.striker] === p ? ' *' : ''}</small>
        <strong>{p.runs} <em>({p.balls})</em></strong></div>)}
      <Link to="/match?view=scorecard#views">Scorecard <ArrowUpRight/></Link>
    </section>
    <Features/>
  </article>
}
