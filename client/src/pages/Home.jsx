import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Score from '../components/match/Score'
import Rankings from '../components/leaderboard/Rankings'
import { Feed } from '../components/match/Details'

export default function Home() {
  return <div className="gridMain">
    <div className="stack"><h1>Live cricket</h1><Score/>
      <Link className="primary" to="/match">Open match centre <ArrowRight/></Link>
      <section className="panel stack"><h2>Recent deliveries</h2><Feed/></section>
    </div>
    <aside><Rankings/></aside>
  </div>
}
