import { useEffect, useState } from 'react'

export const INTL_MATCHES = [
  {
    id: 'ind-aus',
    label: 'IND vs AUS',
    format: 'T20I',
    series: 'Border–Gavaskar T20',
    home: { code: 'IND', name: 'India', batters: ['Aarav Mehta', 'Kabir Rao', 'Rohan Verma', 'Dev Kapoor', 'Nikhil Iyer', 'Vikram Joshi'] },
    away: { code: 'AUS', name: 'Australia', batters: ['Finn Jones', 'Liam Carter', 'Noah Reid', 'Sam Brooks', 'Mason Cole', 'Jack Hughes'] },
    bowlers: ['Finn Jones', 'Noah Reid', 'Jack Hughes', 'Mason Cole'],
    first: { team: 'Australia', code: 'AUS', runs: 158, wickets: 7, overs: '20.0' },
    startRuns: 46, startWickets: 1, startLegal: 32,
  },
  {
    id: 'eng-sa',
    label: 'ENG vs SA',
    format: 'T20I',
    series: 'Champions Series',
    home: { code: 'ENG', name: 'England', batters: ['Oliver Shaw', 'Harry Bennett', 'Arthur Lane', 'Charlie Ward', 'Ben Foster', 'Theo Price'] },
    away: { code: 'SA', name: 'South Africa', batters: ['Luan Pretorius', 'Ruan Botha', 'Sipho Dlamini', 'Zain Patel', 'Thabo Nkosi', 'Kyle Meyer'] },
    bowlers: ['Thabo Nkosi', 'Kyle Meyer', 'Sipho Dlamini', 'Zain Patel'],
    first: null,
    startRuns: 64, startWickets: 2, startLegal: 45,
  },
  {
    id: 'pak-nz',
    label: 'PAK vs NZ',
    format: 'T20I',
    series: 'Tri-Nation Cup',
    home: { code: 'PAK', name: 'Pakistan', batters: ['Hamza Ali', 'Bilal Ahmed', 'Usman Tariq', 'Saad Malik', 'Farhan Raza', 'Adeel Khan'] },
    away: { code: 'NZ', name: 'New Zealand', batters: ['Kane Taylor', 'Cole Fraser', 'Dylan Scott', 'Ethan Bell', 'Lucas Grant', 'Owen Reid'] },
    bowlers: ['Dylan Scott', 'Owen Reid', 'Ethan Bell', 'Lucas Grant'],
    first: { team: 'New Zealand', code: 'NZ', runs: 144, wickets: 6, overs: '20.0' },
    startRuns: 29, startWickets: 0, startLegal: 19,
  },
]

const POOL = [0, 0, 1, 1, 1, 2, 4, 4, 6, 'wicket', 'wide']

function formatOvers(legal) {
  return `${Math.floor(legal / 6)}.${legal % 6}`
}

function createInitialState(fixture) {
  const balls = []
  let runs = 0
  let wickets = 0
  let legal = 0
  let seq = 1
  const targetLegal = fixture.startLegal
  while (legal < targetLegal && wickets < 8) {
    const pick = POOL[(seq * 7 + legal * 3 + fixture.id.length) % POOL.length]
    const extra = pick === 'wide'
    const isWicket = pick === 'wicket'
    const addRuns = extra ? 1 : isWicket ? 0 : pick
    if (!extra) legal += 1
    runs += addRuns
    if (isWicket) wickets += 1
    const over = Math.floor((legal - (extra ? 0 : 1)) / 6) + 1
    balls.push({
      seq: seq++,
      gameId: 1,
      innings: fixture.first ? 2 : 1,
      over: Math.max(1, over),
      runs: addRuns,
      outcome: pick,
      wicket: isWicket,
      batter: fixture.home.batters[wickets % fixture.home.batters.length],
      bowler: fixture.bowlers[(Math.max(1, over) - 1) % fixture.bowlers.length],
      score: { runs, wickets, overs: formatOvers(legal), legalBalls: legal },
      overComplete: !extra && legal % 6 === 0,
      timestamp: new Date().toISOString(),
    })
  }
  return { runs, wickets, legal, seq, balls }
}

export function useIntlPreview(fixture) {
  const [state, setState] = useState(() => fixture ? createInitialState(fixture) : null)

  useEffect(() => {
    if (!fixture) { setState(null); return }
    setState(createInitialState(fixture))
    const timer = setInterval(() => {
      setState(prev => {
        if (!prev || prev.legal >= 120 || prev.wickets >= 10) return createInitialState(fixture)
        const pick = POOL[Math.floor(Math.random() * POOL.length)]
        const extra = pick === 'wide'
        const isWicket = pick === 'wicket'
        const addRuns = extra ? 1 : isWicket ? 0 : pick
        const nextLegal = extra ? prev.legal : prev.legal + 1
        const nextRuns = prev.runs + addRuns
        const nextWickets = isWicket ? prev.wickets + 1 : prev.wickets
        const over = Math.max(1, Math.floor((nextLegal - (extra ? 0 : 1)) / 6) + 1)
        const ball = {
          seq: prev.seq + 1,
          gameId: 1,
          innings: fixture.first ? 2 : 1,
          over,
          runs: addRuns,
          outcome: pick,
          wicket: isWicket,
          batter: fixture.home.batters[nextWickets % fixture.home.batters.length],
          bowler: fixture.bowlers[(over - 1) % fixture.bowlers.length],
          score: { runs: nextRuns, wickets: nextWickets, overs: formatOvers(nextLegal), legalBalls: nextLegal },
          overComplete: !extra && nextLegal % 6 === 0,
          timestamp: new Date().toISOString(),
        }
        return {
          runs: nextRuns,
          wickets: nextWickets,
          legal: nextLegal,
          seq: prev.seq + 1,
          balls: [...prev.balls.slice(-119), ball],
        }
      })
    }, 3200)
    return () => clearInterval(timer)
  }, [fixture?.id])

  return state
}
