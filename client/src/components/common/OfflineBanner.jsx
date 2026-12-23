import { WifiOff } from 'lucide-react'
import { Scorecard } from '../match/Details'

export default function OfflineBanner({ snapshot }) {
  return <section className="panel stack narrow">
    <h2 role="status"><WifiOff/>Offline · Live updates paused</h2>
    {snapshot ? <>
      <p>Saved scorecard · Game {snapshot.match.gameId} · Last updated {new Date(snapshot.saved).toLocaleString()}</p>
      <Scorecard/>
    </> : <p>No saved scorecard available. Connect to load a match.</p>}
  </section>
}
