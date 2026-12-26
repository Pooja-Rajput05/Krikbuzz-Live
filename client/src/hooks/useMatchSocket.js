import { useEffect, useState } from 'react'
import { api, demo } from '../services/api'

function merge(old, incoming, key, limit) {
  const map = new Map(old.map(item => [item[key], item]))
  for (const item of incoming) map.set(item[key], { ...map.get(item[key]), ...item })
  return [...map.values()].sort((a, b) => key === 'seq' ? a.seq - b.seq :
    a.timestamp.localeCompare(b.timestamp) || a._id.localeCompare(b._id)).slice(-limit)
}

function mergeSummaries(old, incoming) {
  const items = new Map([...old, ...incoming].map(item => [item.seq, item]))
  return [...items.values()].sort((a, b) => b.seq - a.seq).slice(0, 4)
}

export function useMatchSocket() {
  const [summaries, setSummaries] = useState([])
  const [match, setMatch] = useState()
  const [balls, setBalls] = useState([])
  const [messages, setMessages] = useState()
  const [board, setBoard] = useState()
  const [status, setStatus] = useState('Connecting')
  const [siteAccess, setSiteAccess] = useState(false)
  const [issue, setIssue] = useState('')
  const [retry, restart] = useState(0)

  useEffect(() => {
    let stopped = false, socket, timer, refreshTimer, cursor, attempts = 0
    async function snapshot() {
      const { matches } = await api('/matches')
      const current = matches.find(item => item.id === 'demo')
      if (!current) throw new Error('No demo match available yet.')
      if (!stopped) setMatch(old => !old || current.seq >= old.seq ? current : old)
      return current
    }

    function reconnect() {
      if (stopped) return
      setStatus('Reconnecting')
      timer = setTimeout(connect, Math.min(15000, 750 * 2 ** attempts++))
    }

    async function connect() {
      try {
        const current = await snapshot()
        if (stopped) return
        cursor ??= current.seq
        const url = new URL('/ws', location.href)
        url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
        url.search = new URLSearchParams({ matchId: 'demo', since: cursor })
        socket = new WebSocket(url)
        const active = socket
        // Commentary can beat the initial history request or a replayed ball.
        const lines = new Map()
        const withLine = ball => lines.has(ball.seq)
          ? { ...ball, commentary: lines.get(ball.seq) } : ball
        active.onclose = event => {
          if (event.code === 1008) {
            cursor = undefined
            if (!stopped) { setBalls([]); setMatch(null) }
          }
          reconnect()
        }
        active.onopen = () => {
          if (stopped) return active.close()
          setStatus('Connected')
          setSiteAccess(false)
          setIssue('')
          attempts = 0
          // Refresh non-replayed data after subscribing, merging any concurrent events.
          const since = Math.max(0, current.seq - 320)
          const valid = () => !stopped && active === socket
          const failed = () => { if (valid()) setIssue('Some match data could not load.') }
          api(demo + '/balls?since=' + since).then(data => {
            if (!valid()) return
            const history = data.balls.map(withLine)
            setBalls(old => merge(old, history, 'seq', 320))
          }).catch(failed)
          api(demo + '/chat').then(data => {
            if (valid()) setMessages(old => merge(data.messages, old || [], '_id', 50))
          }).catch(failed)
          api(demo + '/summaries').then(data => {
            if (valid()) setSummaries(old => mergeSummaries(old, data.summaries))
          }).catch(failed)
          const baseline = cursor
          api(demo + '/leaderboard').then(data => {
            if (valid()) setBoard(old => old?.throughSeq > baseline ? old : data)
          }).catch(failed)
        }
        active.onmessage = ({ data }) => {
          if (stopped || active !== socket) return
          const event = JSON.parse(data)
          if (event.type === 'summary') setSummaries(old => mergeSummaries(old, [event.summary]))
          if (event.type === 'chat') setMessages(old => merge(old || [], [event.message], '_id', 50))
          if (event.type === 'leaderboard') setBoard(event)
          if (event.type === 'commentary') {
            lines.set(event.seq, event.commentary)
            if (lines.size > 320) lines.delete(lines.keys().next().value)
            setBalls(old => old.map(b => b.seq === event.seq ? { ...b, commentary: event.commentary } : b))
          }
          if (event.type !== 'ball' || event.seq <= cursor) return
          if (event.seq !== cursor + 1) return active.close()
          cursor = event.seq
          const ball = withLine(event)
          setBalls(old => merge(old, [ball], 'seq', 320))
          clearTimeout(refreshTimer)
          refreshTimer = setTimeout(() => snapshot().catch(() => active.close()), 60)
        }
      } catch (e) {
        if (!stopped) {
          setSiteAccess(Boolean(e.siteAccess))
          setIssue(e.message)
        }
        reconnect()
      }
    }
    connect()
    return () => {
      stopped = true
      clearTimeout(timer)
      clearTimeout(refreshTimer)
      socket?.close()
    }
  }, [retry])
  return { match, balls, summaries, messages, board, status, issue, siteAccess, retry: () => restart(n => n + 1) }
}
