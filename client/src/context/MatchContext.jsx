import { createContext, useContext } from 'react'
import { useMatchSocket } from '../hooks/useMatchSocket'
const Match = createContext(null)
export const useMatchData = () => useContext(Match)
export function MatchProvider({ children }) {
  const data = useMatchSocket()
  return <Match.Provider value={data}>{children}</Match.Provider>
}
