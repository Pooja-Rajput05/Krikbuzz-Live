import { Link, NavLink } from 'react-router-dom'
import { House, Radio, Trophy, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  return <header><div className="wrap row">
    <Link className="brand" to="/"><svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="17" fill="currentColor"/>
      <path d="M3 25 Q20 23 25 3 M10 33 Q13 15 33 11" fill="none" stroke="var(--paper)" strokeWidth="2.5"/>
    </svg><span>Krikbuzz <i>LIVE</i></span></Link>
    <nav><NavLink to="/"><House/>Home</NavLink><NavLink to="/match"><Radio/>Match</NavLink>
      <NavLink to="/leaderboard"><Trophy/>Ranks</NavLink></nav>
    {user ? <button onClick={logout} aria-label="Sign out" title="Sign out"><span className="truncate max-w-20">{user.name}</span><LogOut/></button>
      : <Link className="primary" to="/login">Sign in</Link>}
  </div></header>
}
