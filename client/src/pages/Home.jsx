import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight, ArrowUpRight, Target, MessagesSquare, Mic, BellRing, WifiOff, Trophy } from 'lucide-react'
import { useScore, Chip } from '../components/match/Score'
import { useMatchData } from '../context/MatchContext'
import { Feed, Commentary } from '../components/match/Details'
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
    <section id="latest" className="latest reveal">
      <div><small className="eyebrow">Ball by ball</small><h2>From the <i>middle.</i></h2>
        <Link className="textlink" to="/match?view=feed#views">Full feed <ArrowRight/></Link>
      </div>
      <Feed limit={3}/>
    </section>
    <section className="onAir">
      <div className="row"><h2><Mic/> AI commentary</h2>
        <Link className="textlink" to="/match?view=commentary#views">Full commentary <ArrowRight/></Link>
      </div>
      <Commentary limit={1}/>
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
