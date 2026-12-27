import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUp, Sparkles, Target, Zap } from 'lucide-react'
import WicketAlerts from './WicketAlerts'
import { OnField, OverExplorer } from './MatchPulse'
import { useMatchData } from '../../context/MatchContext'
import { outcome, resultText } from '../../utils/cricket'

export function TeamCrest({ team }) {
  const isMI = team === 'Mumbai'
  return (
    <span className={'teamCrest ' + (isMI ? 'crestMI' : 'crestCSK')} aria-hidden="true">
      {isMI ? 'MI' : 'CSK'}
    </span>
  )
}

export function Chip({ ball }) {
  const val = outcome(ball)
  const label = { W: 'Wicket', Wd: 'Wide', Nb: 'No ball', 0: 'Dot ball' }[val] ?? `${val} ${val === 1 ? 'run' : 'runs'}`
  return <span className={'chip ball' + val} title={label} aria-label={label}>{val === 0 ? '•' : val}</span>
}

export function useScore() {
  const { match, balls, status } = useMatchData()
  const card = match.cards.at(-1)
  const firstCard = match.cards.length > 1 ? match.cards[0] : null
  const last = balls.at(-1)
  const score = last?.seq > match.seq ? last.score : card
  const team = last?.seq > match.seq && last.innings !== match.innings
    ? (last.innings === 1 ? 'Mumbai' : 'Chennai') : card.team
  const opponent = team === 'Mumbai' ? 'Chennai' : 'Mumbai'
  const latest = last?.seq > match.seq ? last : match
  const recent = balls.filter(b => b.gameId === latest.gameId && b.innings === latest.innings).slice(-6)
  const result = last?.seq > match.seq ? last.result : match.result
  return { score, card, firstCard, team, opponent, recent, result, status, latest, balls, match }
}

export function matchEquation(score, team, result) {
  if (result) return resultText(result)
  const ballsLeft = Math.max(0, 120 - (score.legalBalls || 0))
  const ballWord = ballsLeft === 1 ? 'ball' : 'balls'
  if (score.target != null) {
    const need = score.target - score.runs
    if (need <= 0) return `${team} reached the target`
    return `${team} need ${need} ${need === 1 ? 'run' : 'runs'} from ${ballsLeft} ${ballWord}`
  }
  return `${team} batting first · ${ballsLeft} ${ballWord} left`
}

export function CompactScore({ targetRef, alwaysShow = false }) {
  const { score, team, result, status, recent } = useScore()
  const [visible, setVisible] = useState(alwaysShow)

  useEffect(() => {
    if (alwaysShow) { setVisible(true); return }
    const node = targetRef?.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0),
      { threshold: 0 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [targetRef, alwaysShow])

  if (!visible) return null
  const lastBall = recent.at(-1)
  const eq = status === 'Connected' ? matchEquation(score, team, result) : `${status} · Saved`

  const inner = (
    <>
      <span className="compactScoreMain">
        <TeamCrest team={team} />
        <strong>{team} {score.runs}/{score.wickets}</strong>
        <span className="mono" style={{ fontSize: 13, color: '#98b2aa' }}>({score.overs})</span>
      </span>
      <span className="compactEq">{eq}</span>
      <span className="compactRight">
        {lastBall && <><span>Last</span><Chip ball={lastBall} /></>}
        {alwaysShow ? <span>Arena →</span> : <ArrowUp size={15} aria-hidden="true" />}
      </span>
    </>
  )

  return (
    <div className={'compactBarWrap' + (alwaysShow ? '' : ' floating')} role="region" aria-label="Compact live score">
      {alwaysShow ? (
        <Link className="compactBar" to="/">{inner}</Link>
      ) : (
        <button type="button" className="compactBar" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          {inner}
        </button>
      )}
    </div>
  )
}

export default function Score({ sectionRef }) {
  const { score, card, firstCard, team, opponent, recent, result, status, latest, balls } = useScore()
  const equation = matchEquation(score, team, result)

  return (
    <div className="stack" ref={sectionRef} style={{ gap: 14 }}>
      <section className="arenaHero" aria-label="Live scoreboard">
        <div className="arenaTop">
          <div className="arenaMeta">
            <span className={'liveTag' + (status === 'Connected' ? '' : ' paused')}>
              <i aria-hidden="true" />
              {status === 'Connected' ? 'LIVE PLAY' : status}
            </span>
            <span>T20 · DEMO</span>
            <span>·</span>
            <span>INN {latest.innings}</span>
            <span>·</span>
            <span>GAME #{latest.gameId}</span>
          </div>
          <WicketAlerts />
        </div>

        <div className="arenaBody">
          <div>
            <div className="versusRow">
              <span className="crestPill batting">
                <TeamCrest team={team} />
                {team}
              </span>
              <span className="vsChip">VS</span>
              <span className="crestPill">
                <TeamCrest team={opponent} />
                {opponent}
              </span>
            </div>

            <div aria-live="polite" aria-atomic="true">
              <div className="scoreLine">
                <strong className="scoreBig" key={latest.seq}>{score.runs}/{score.wickets}</strong>
                <span className="scoreOv">{score.overs} ov</span>
              </div>
              <p className="oppSummary">
                {opponent}: {firstCard ? <strong>{firstCard.runs}/{firstCard.wickets} ({firstCard.overs} ov)</strong> : 'Yet to bat'}
              </p>
            </div>

            <div className="eqBadge">
              <Zap size={15} aria-hidden="true" />
              {equation}
            </div>

            <div className="ratePills">
              <span className="ratePill">CRR <strong>{score.runRate?.toFixed(2) ?? '—'}</strong></span>
              {score.target != null && (
                <>
                  <span className="ratePill">RRR <strong>{score.requiredRate?.toFixed(2) ?? '—'}</strong></span>
                  <span className="ratePill">TARGET <strong>{score.target}</strong></span>
                </>
              )}
              <span className="ratePill">EXTRAS <strong>{card?.extras ?? 0}</strong></span>
            </div>

            {recent.length > 0 && (
              <div className="heroLastSix" aria-label="Last six deliveries">
                <small>LAST 6</small>
                <div className="explorerChips" style={{ flex: 'none' }}>
                  {recent.map(b => <Chip key={b.seq} ball={b} />)}
                </div>
              </div>
            )}

            <div className="heroActions">
              <Link className="heroCtaPrimary" to="/predict">
                <Target size={15} aria-hidden="true" />
                Call next over
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link className="heroCtaGhost" to="/ask">
                <Sparkles size={15} aria-hidden="true" />
                Ask the match
              </Link>
            </div>
          </div>

          <OverExplorer
            gameId={latest.gameId}
            innings={latest.innings}
            balls={balls}
            finished={Boolean(card?.finished || result)}
          />
        </div>
      </section>

      <OnField card={card} result={result} />
    </div>
  )
}
