import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ActiveMatchProvider } from './context/ActiveMatchContext'
import { MatchProvider, useMatchData } from './context/MatchContext'
import Header, { Footer } from './components/layout/Header'
import Login from './pages/Login'
import Signup from './pages/Signup'
import MatchCentre from './pages/MatchCentre'
import Leaderboard from './pages/Leaderboard'
import ActionPage from './pages/ActionPage'

function PageStart() {
  const { pathname } = useLocation()
  useEffect(() => {
    const titles = {
      '/': 'Live T20 Match',
      '/match': 'Match Centre',
      '/predict': 'Predict the Over',
      '/ask': 'Ask the Match',
      '/chat': 'Fan Chat',
      '/leaderboard': 'Leaderboard',
      '/login': 'Sign in',
      '/signup': 'Create account',
    }
    document.title = (titles[pathname] || 'Live Cricket') + ' | Krikbuzz Live'
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function reopenUrl() {
  const url = new URL(window.location.href)
  url.searchParams.set('reopen', '1')
  return url.href
}

function LivePages() {
  const { match, issue, retry, status, siteAccess } = useMatchData()
  return (
    <>
      {(issue || status === 'Reconnecting') && (
        <div className="statusBanner row" role="alert">
          <span>{issue || 'Reconnecting to live scores…'}</span>
          {siteAccess
            ? <a className="primary" href={reopenUrl()}>Reopen</a>
            : <button className="primary" onClick={retry}>Retry</button>}
        </div>
      )}
      {match ? <Outlet /> : issue ? null : (
        <div className="card panelPad" style={{ height: 260 }} role="status">
          Connecting to live match…
        </div>
      )}
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ActiveMatchProvider>
          <PageStart />
          <Header />
          <main className="wrap">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route element={<MatchProvider><LivePages /></MatchProvider>}>
                <Route index element={<MatchCentre />} />
                <Route path="/match" element={<MatchCentre />} />
                <Route path="/predict" element={<ActionPage mode="predict" />} />
                <Route path="/ask" element={<ActionPage mode="ask" />} />
                <Route path="/chat" element={<ActionPage mode="chat" />} />
                <Route path="/leaderboard" element={<Leaderboard />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </ActiveMatchProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
