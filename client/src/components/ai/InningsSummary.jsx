import { Sparkles } from 'lucide-react'
import { useMatchData } from '../../context/MatchContext'

export default function InningsSummary({ embedded = false }) {
  const { summaries = [], match } = useMatchData()
  const recent = summaries.filter(item => item.gameId >= match.gameId - 1)
  if (!recent.length) {
    if (!embedded) return null
    return (
      <section className="embeddedSummary stack">
        <h3><Sparkles size={18} aria-hidden="true" /> Innings highlights</h3>
        <p>Three key highlights will appear here once an innings finishes (requires Gemini).</p>
      </section>
    )
  }
  const content = (
    <>
      {embedded
        ? <h3><Sparkles size={18} aria-hidden="true" /> AI innings recap</h3>
        : <h2><Sparkles />AI innings recap</h2>}
      {recent.map((item, i) => (
        <details key={item.seq} open={i === 0} className="recapItem">
          <summary className="cursor-pointer accent">Game {item.gameId} · Innings {item.innings}</summary>
          <p className="my-3">{item.summary}</p>
          <ul className="recapHighlights">
            {item.highlights.map(line => <li key={line}>{line}</li>)}
          </ul>
        </details>
      ))}
    </>
  )
  return embedded
    ? <section className="embeddedSummary stack">{content}</section>
    : <section className="panel stack">{content}</section>
}
