import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { House, Radio, Trophy, LogOut, Moon, Sun, Compass, ArrowUp, ArrowUpRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import InstallPrompt from '../common/InstallPrompt'

function Brand() {
  return <Link className="brand" to="/" aria-label="Krikbuzz Live home">
    <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="17" fill="currentColor"/>
      <path d="M3 25 Q20 23 25 3 M10 33 Q13 15 33 11" fill="none" stroke="var(--paper)" strokeWidth="2.5"/>
    </svg><span>Krikbuzz <i>LIVE</i></span></Link>
}

function Theme() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  function toggle() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]').content = dark ? '#f8f5ec' : '#101d19'
    setDark(!dark)
    try { localStorage.setItem('theme', theme) } catch { /* Session only */ }
  }
  return <button className="round" onClick={toggle} aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' theme'}>
    {dark ? <Sun/> : <Moon/>}
  </button>
}

export default function Header() {
  const { user, logout } = useAuth()
  const {pathname, hash} = useLocation()
  const exploring = pathname === '/' && hash === '#features'
  return <header><div className="wrap row">
    <Brand/>
    <nav aria-label="Main">
      <Link to="/" aria-current={pathname === '/' && !exploring ? 'page' : undefined}><House/>Home</Link>
      <NavLink to="/match"><Radio/>Match</NavLink>
      <Link to="/#features" aria-current={exploring ? 'location' : undefined}><Compass/>Features</Link>
      <NavLink to="/leaderboard"><Trophy/>Ranks</NavLink>
    </nav>
    <div className="actions"><Theme/>
      {user ? <button onClick={logout} aria-label="Sign out" title="Sign out"><span className="truncate max-w-20">{user.name}</span><LogOut/></button>
        : <Link className="primary" to="/login">Sign in <ArrowUpRight/></Link>}
    </div>
  </div></header>
}

export function Footer() {
  const { user } = useAuth()
  return <footer><div className="wrap">
    <div className="footgrid">
      <div><Brand/><p>Live T20 simulation, ball by ball.</p><InstallPrompt/></div>
      <div><small>Follow</small><Link to="/match?view=feed#views">Ball by ball</Link><Link to="/match">Live match</Link>
        <Link to="/match?view=scorecard#views">Full scorecard</Link><Link to="/match?view=commentary#views">Commentary</Link></div>
      <div><small>Play</small><Link to="/match#predict">Predict an over</Link>
        <Link to="/leaderboard">Leaderboard</Link><Link to="/match?view=chat#views">Fan chat</Link><Link to="/match?view=ask#views">Ask the match</Link></div>
      <div><small>Krikbuzz</small><Link to="/#features">How it works</Link>
        {!user && <Link to="/signup">Join as a fan</Link>}
        <a href="https://github.com/Pooja-Rajput05/Krikbuzz-Live" target="_blank" rel="noreferrer">GitHub <ArrowUpRight className="inline" size={14}/></a></div>
    </div>
    <div className="row"><span>© {new Date().getFullYear()} Krikbuzz Live</span>
      <button onClick={() => { window.scrollTo({top:0}); document.querySelector('header .brand').focus({preventScroll:true}) }}>Back to top <ArrowUp/></button>
    </div>
  </div></footer>
}
