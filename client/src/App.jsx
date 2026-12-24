import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { MatchProvider, useMatchData } from './context/MatchContext'
import Header from './components/layout/Header'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Home from './pages/Home'
import MatchCentre from './pages/MatchCentre'
import Leaderboard from './pages/Leaderboard'

function PageStart() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({top: 0, behavior: 'instant'}) }, [pathname])
  return null
}

function LivePages() {
  const { match, issue, retry, status } = useMatchData()
  return <>
    {(issue || status === 'Reconnecting') && <div className="panel row mb-4" role="alert">
      {issue || 'Reconnecting to live scores…'}<button onClick={retry}>Retry</button></div>}
    {match ? <Outlet/> : <div className="panel h-64 motion-safe:animate-pulse" role="status">Loading match…</div>}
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
  </AuthProvider></BrowserRouter>
}
