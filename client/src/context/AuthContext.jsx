import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../services/api'

const Auth = createContext(null)
export const useAuth = () => useContext(Auth)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(sessionStorage.getItem('session'))?.user)
  function logout() {
    sessionStorage.removeItem('session')
    setUser(null)
  }
  useEffect(() => {
    window.addEventListener('session-expired', logout)
    return () => window.removeEventListener('session-expired', logout)
  }, [])
  async function signIn(mode, fields) {
    const session = await api('/auth/' + mode, fields)
    sessionStorage.setItem('session', JSON.stringify(session))
    setUser(session.user)
  }
  return <Auth.Provider value={{ user, signIn, logout }}>{children}</Auth.Provider>
}
