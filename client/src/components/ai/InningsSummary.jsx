import { Sparkles } from 'lucide-react'
import { useMatchData } from '../../context/MatchContext'

export default function InningsSummary() {
  const { summaries, match } = useMatchData()
  const recent = summaries.filter(item => item.gameId >= match.gameId - 1)
  if (!recent.length) return null
  return <section className="panel stack">
    <h2><Sparkles/>AI innings recap</h2>
    {recent.map((item, i) => <details key={item.seq} open={i === 0}>
      <summary className="cursor-pointer accent">Game {item.gameId} · Innings {item.innings}</summary>
      <p className="my-3">{item.summary}</p>
      <ul className="list-disc pl-5 space-y-2 text-sm">
        {item.highlights.map(line => <li key={line}>{line}</li>)}
      </ul>
    </details>)}
  </section>
}
