import { createContext, useContext, useState } from 'react'
import { INTL_MATCHES } from '../data/intlMatches'

const ActiveMatchContext = createContext({
  activeMatchId: 'demo',
  setActiveMatchId: () => {},
  selectedIntl: null,
})

export function ActiveMatchProvider({ children }) {
  const [activeMatchId, setActiveMatchIdState] = useState(() => {
    try {
      const saved = sessionStorage.getItem('active_match_id')
      if (saved === 'demo' || INTL_MATCHES.some(m => m.id === saved)) return saved
    } catch { /* ignore */ }
    return 'demo'
  })

  function setActiveMatchId(id) {
    setActiveMatchIdState(id)
    try { sessionStorage.setItem('active_match_id', id) } catch { /* ignore */ }
  }

  const selectedIntl = INTL_MATCHES.find(m => m.id === activeMatchId) || null
  return (
    <ActiveMatchContext.Provider value={{ activeMatchId, setActiveMatchId, selectedIntl }}>
      {children}
    </ActiveMatchContext.Provider>
  )
}

export const useActiveMatch = () => useContext(ActiveMatchContext)
