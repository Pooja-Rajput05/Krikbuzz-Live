import { Link } from 'react-router-dom'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { useScore } from '../components/match/Score'
import { Feed } from '../components/match/Details'
import InstallPrompt from '../components/common/InstallPrompt'
import { resultText } from '../utils/cricket'

export default function Home() {
  const { team, score, result, latest, status } = useScore()
  const opponent = team === 'Mumbai' ? 'Chennai' : 'Mumbai'
  return <article className="edition">
    <section className="cover">
      <div className="intro">
        <div className="kicker"><small className="live">{status === 'Connected' ? '● Live' : status}</small>
          <small>T20 &nbsp; / &nbsp; {team} v {opponent}</small></div>
        <h1>{team}<br/><i>{result ? 'innings over.' : 'at the crease.'}</i></h1>
        <div className="numbers" aria-live="polite" aria-atomic="true">
          <b key={latest.seq}>{score.runs}/{score.wickets}</b>
          <span><small>Overs</small>{score.overs}</span>
          <span><small>{score.target ? 'Target' : 'Run rate'}</small>{score.target ?? score.runRate?.toFixed(2) ?? '—'}</span>
        </div>
        {result && <p>{resultText(result)}</p>}
        <Link className="primary" to="/match">Open match centre <ArrowRight/></Link>
      </div>
      <figure><img src="/images/cover.webp" width="1254" height="1254" fetchPriority="high" alt="A batter driving through the covers in the late afternoon light"/></figure>
    </section>
    <a className="down" href="#latest"><ArrowDown/>Latest deliveries</a>
    <section id="latest" className="latest">
      <h2>From the middle</h2>
      <Feed limit={3}/>
    </section>
    <footer className="row"><small>Krikbuzz Live · T20 simulator</small><InstallPrompt/></footer>
  </article>
}
