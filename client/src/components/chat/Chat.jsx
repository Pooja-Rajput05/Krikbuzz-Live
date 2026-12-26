import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Send, MessagesSquare, Check } from 'lucide-react'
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
  const follow = useRef(true)
  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])
  useEffect(() => {
    if (follow.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, busy])
  async function send(event) {
    event.preventDefault()
    if (!text.trim() || busy || wait) return
    follow.current = true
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
  return <div className="conversation">
    <div className="threadTitle"><MessagesSquare/><div><h2>Fan chat</h2>
      <p>Chat with other fans. For instant match stats, <Link to="/match?view=ask#views">ask Krikbuzz AI</Link>.</p>
    </div></div>
    <div className="thread" ref={log} role="log" aria-label="Fan messages"
      onScroll={({currentTarget:el}) => { follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40 }}>
      {!messages ? 'Loading conversation…' : !messages.length ? <div className="welcome"><MessagesSquare/><h3>Start the conversation.</h3></div> :
        messages.map(m => {
          const mine = m.userId === user?.id
          return <div className={'fanLine' + (mine ? ' outgoing' : '')} key={m._id}>
            {!mine && <span aria-hidden="true">{m.name.slice(0,1).toUpperCase()}</span>}
            <div><div className="byline"><strong>{mine ? 'You' : m.name}</strong>
              <time dateTime={m.timestamp}>{new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</time>
              {mine && <Check aria-label="Sent"/>}</div>
              <div className={'bubble' + (mine ? ' mine' : '')}>{m.text}</div>
            </div>
          </div>
        })}
    </div>
    {busy && <p role="status" className="thinking">Sending…</p>}
    {error && <p role="alert">{error}</p>}
    {wait > 0 && <p>Try again in {wait}s</p>}
    {user ? <form className="composer inlineForm" onSubmit={send}>
      <input aria-label="Message" placeholder="Join the conversation…" maxLength={300} value={text}
        readOnly={busy} onChange={e => setText(e.target.value)} />
      <button className="primary" aria-label="Send message" disabled={busy || !!wait || !text.trim() || status !== 'Connected'}><Send/></button>
    </form> : <Link to="/login">Sign in to chat →</Link>}
  </div>
}
