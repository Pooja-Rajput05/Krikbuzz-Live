import { createContext, useContext, useEffect, useState } from 'react'
import { useMatchSocket } from '../hooks/useMatchSocket'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { readScore, saveScore } from '../services/offlineStorage'
import OfflineBanner from '../components/common/OfflineBanner'

const Match = createContext(null)
export const useMatchData = () => useContext(Match)

function Connected({ children }) {
  const data = useMatchSocket()
  useEffect(() => {
    if (data.match) saveScore(data.match).catch(() => console.warn('Offline storage unavailable'))
  }, [data.match])
  return <Match.Provider value={data}>{children}</Match.Provider>
}

function Offline() {
  const [snapshot, setSnapshot] = useState(undefined)
  useEffect(() => {
    readScore().then(value => setSnapshot(value || null)).catch(() => setSnapshot(null))
  }, [])
  if (snapshot === undefined) return <p role="status">Opening saved scorecard…</p>
  return <Match.Provider value={{ match: snapshot?.match }}>
    <OfflineBanner snapshot={snapshot}/>
  </Match.Provider>
}

export function MatchProvider({ children }) {
  return useOnlineStatus() ? <Connected>{children}</Connected> : <Offline/>
}
