import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { MatchProvider, useMatchData } from './context/MatchContext'
import Header, { Footer } from './components/layout/Header'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Home from './pages/Home'
import MatchCentre from './pages/MatchCentre'
import Leaderboard from './pages/Leaderboard'

function PageStart() {
  const previous = useRef()
  const { pathname, hash, key, search } = useLocation()
  useEffect(() => {
    const titles = {'/':'Live T20', '/match':'Match centre', '/leaderboard':'Fan rankings', '/login':'Sign in', '/signup':'Join'}
    document.title = (titles[pathname] || 'Cricket') + ' | Krikbuzz Live'
    const switchingTab = previous.current === '/match' && pathname === '/match' && search
    previous.current = pathname
    if (switchingTab && !hash) return
    if (!hash) {
      window.scrollTo({top:0, behavior:'instant'})
      return
    }
    const scroll = () => {
      const section = document.getElementById(hash.slice(1))
      section?.scrollIntoView()
      return !!section
    }
    if (scroll()) return
    const observer = new MutationObserver(() => { if (scroll()) observer.disconnect() })
    observer.observe(document.querySelector('main'), {childList:true, subtree:true})
    return () => observer.disconnect()
  }, [pathname, hash, key, search])
  return null
}

function reopenUrl() {
  const url = new URL(window.location.href)
  url.searchParams.set('reopen', '1')
  return url.href
}

function LivePages() {
  const { match, issue, retry, status, siteAccess } = useMatchData()
  return <>
    {(issue || status === 'Reconnecting') && <div className="panel row mb-4" role="alert">
      {issue || 'Reconnecting to live scores…'}{siteAccess
        ? <a className="primary" href={reopenUrl()}>Reopen</a>
        : <button onClick={retry}>Retry</button>}</div>}
    {match ? <Outlet/> : issue ? null : <div className="panel h-64 motion-safe:animate-pulse" role="status">Loading match…</div>}
  </>
}

export default function App() {
  return <BrowserRouter><AuthProvider>
    <PageStart/>
    <Header/>
    <main className="wrap">
      <Routes>
        <Route path="/login" element={<Login/>}/>
        <Route path="/signup" element={<Signup/>}/>
        <Route element={<MatchProvider><LivePages/></MatchProvider>}>
          <Route index element={<Home/>}/>
          <Route path="/match" element={<MatchCentre/>}/>
          <Route path="/leaderboard" element={<Leaderboard/>}/>
        </Route>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </main>
    <Footer/>
  </AuthProvider></BrowserRouter>
}
