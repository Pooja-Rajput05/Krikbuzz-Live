import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useMatchData } from '../../context/MatchContext'
import { api, demo } from '../../services/api'

export default function Chat() {
  const { user } = useAuth()
  const { messages, status } = useMatchData()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [wait, setWait] = useState(0)
  const [busy, setBusy] = useState(false)
  const log = useRef()
  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages])
  async function send(event) {
    event.preventDefault()
    if (!text.trim() || busy || wait) return
    setBusy(true)
    setError('')
    try {
      await api(demo + '/chat', { text })
      setText('')
    } catch (e) {
      if (e.retry) setWait(e.retry)
      else setError(e.message)
    } finally { setBusy(false) }
  }
  return <div className="stack">
    <div className="scroll chat" ref={log} role="log" aria-label="Fan messages">
      {!messages ? 'Loading conversation…' : !messages.length ? 'Start the conversation.' :
        messages.map(m => <div key={m._id}><strong>{m.name}</strong>
          <time>{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time><p>{m.text}</p></div>)}
    </div>
    {error && <p role="alert">{error}</p>}
    {wait > 0 && <p>Try again in {wait}s</p>}
    {user ? <form className="inlineForm" onSubmit={send}>
      <input aria-label="Message" placeholder="Join the conversation…" maxLength={300} value={text}
        disabled={busy} onChange={e => setText(e.target.value)} />
      <button className="primary" aria-label="Send message" disabled={busy || !!wait || !text.trim() || status !== 'Connected'}><Send/></button>
    </form> : <Link to="/login">Sign in to chat →</Link>}
  </div>
}
