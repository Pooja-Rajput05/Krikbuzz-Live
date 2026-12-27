import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Radio, Target, Sparkles, MessageSquare, Trophy, LogOut, Moon, Sun, ArrowUp, UserRound, Bell, BellRing } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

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
        <circle cx="14" cy="14" r="9.5" stroke="#ecfdf5" strokeWidth="2" />
        <path d="M8.5 8.5c3.5 3.2 7.5 7.8 11 11" stroke="#a7f3d0" strokeWidth="1.6" strokeDasharray="2 2.2" strokeLinecap="round" />
        <path d="M15.8 5.2 11.4 13.8h4.8l-4 9" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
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
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  )
}

function AlertBell() {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem('wicket_alerts') === 'on' && typeof Notification !== 'undefined' && Notification.permission === 'granted' } catch { return false }
  })
  const [toast, setToast] = useState('')

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 2800)
  }

  async function toggleAlerts() {
    if (typeof Notification === 'undefined') {
      showToast('Alerts unavailable in this browser')
      return
    }
    if (enabled) {
      setEnabled(false)
      try { localStorage.setItem('wicket_alerts', 'off') } catch { /* ignore */ }
      showToast('Wicket alerts paused')
      return
    }
    try {
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
      if (perm === 'granted') {
        setEnabled(true)
        try { localStorage.setItem('wicket_alerts', 'on') } catch { /* ignore */ }
        showToast('Wicket alerts enabled')
      } else {
        showToast('Allow notifications in browser settings')
      }
    } catch {
      showToast('Could not enable alerts')
    }
  }

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        className={'round' + (enabled ? ' alertOn' : '')}
        onClick={toggleAlerts}
        aria-pressed={enabled}
        title={enabled ? 'Wicket alerts on (click to mute)' : 'Enable browser wicket alerts'}
        aria-label={enabled ? 'Mute browser wicket alerts' : 'Enable browser wicket alerts'}
      >
        {enabled ? <BellRing size={19} /> : <Bell size={19} />}
      </button>
      {toast && <div className="navToast" role="status">{toast}</div>}
    </div>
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
                <Icon size={16} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="headerActions">
            <ThemeToggle />
            <AlertBell />
            {user ? (
              <button
                type="button"
                className="headerUser"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
              >
                <UserRound size={16} aria-hidden="true" />
                <span className="truncate max-w-24">{user.name}</span>
                <LogOut size={15} aria-hidden="true" />
              </button>
            ) : (
              <Link className="headerLogin" to="/login">
                <UserRound size={16} aria-hidden="true" />
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav className="bottomNav" aria-label="Mobile navigation">
        {navItems.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon size={19} aria-hidden="true" />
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
      <div className="wrap footerRow">
        <div className="footerLeft">
          <Brand />
          <span className="footerCopy">© {new Date().getFullYear()} Krikbuzz Live · Real-time T20 Match Centre</span>
        </div>
        <div className="footerLinks">
          <Link to="/">Arena</Link>
          <Link to="/predict">Predict</Link>
          <Link to="/ask">Ask AI</Link>
          <Link to="/chat">Stand</Link>
          <Link to="/leaderboard">Ranks</Link>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Back to top <ArrowUp size={15} />
          </button>
        </div>
      </div>
    </footer>
  )
}
