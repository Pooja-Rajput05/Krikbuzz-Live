import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Radio, Target, Sparkles, MessageSquare, Trophy, LogOut, Moon, Sun, ArrowUp, UserRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import InstallPrompt from '../common/InstallPrompt'

const navItems = [
  { to: '/', label: 'Arena', Icon: Radio, end: true },
  { to: '/predict', label: 'Predict', Icon: Target },
  { to: '/ask', label: 'Ask AI', Icon: Sparkles },
  { to: '/chat', label: 'Stand', Icon: MessageSquare },
  { to: '/leaderboard', label: 'Ranks', Icon: Trophy },
]

export function BrandMark() {
  return (
    <span className="brandMark" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="9.5" stroke="#d1fae5" strokeWidth="1.9" />
        <path d="M8.5 8.5c3.5 3.2 7.5 7.8 11 11" stroke="#a7f3d0" strokeWidth="1.6" strokeDasharray="2 2.2" strokeLinecap="round" />
        <path d="M15.8 5.2 11.4 13.8h4.8l-4 9" stroke="#fbbf24" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Krikbuzz Live home">
      <BrandMark />
      <span className="brandWord">Krikbuzz</span>
      <span className="brandBadge">LIVE</span>
    </Link>
  )
}

function ThemeToggle() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  function toggle() {
    const next = !dark
    const theme = next ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    const meta = document.querySelector('meta[name=theme-color]')
    if (meta) meta.content = next ? '#08100f' : '#0d1d1a'
    setDark(next)
    try { localStorage.setItem('theme', theme) } catch { /* Session only */ }
  }
  return (
    <button
      type="button"
      className="round"
      onClick={toggle}
      title={dark ? 'Light mode' : 'Dark mode'}
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  )
}

export default function Header() {
  const { user, logout } = useAuth()
  return (
    <>
      <header className="siteHeader">
        <div className="wrap headerInner">
          <Brand />
          <nav className="pillNav" aria-label="Match navigation">
            {navItems.map(({ to, label, Icon, end }) => (
              <NavLink key={to} to={to} end={end}>
                <Icon size={15} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="headerActions">
            <ThemeToggle />
            {user ? (
              <button
                type="button"
                className="headerUser"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
              >
                <UserRound size={15} aria-hidden="true" />
                <span className="truncate max-w-24">{user.name}</span>
                <LogOut size={14} aria-hidden="true" />
              </button>
            ) : (
              <Link className="headerLogin" to="/login">
                <UserRound size={15} aria-hidden="true" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav className="bottomNav" aria-label="Mobile navigation">
        {navItems.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export function Footer() {
  return (
    <footer className="siteFooter">
      <div className="wrap row" style={{ flexWrap: 'wrap', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Brand />
          <InstallPrompt />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <Link to="/">Arena</Link>
          <Link to="/predict">Predict</Link>
          <Link to="/ask">Ask AI</Link>
          <Link to="/chat">Stand</Link>
          <Link to="/leaderboard">Ranks</Link>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Back to top <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  )
}
