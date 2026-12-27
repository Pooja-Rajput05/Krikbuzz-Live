import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Send, MessagesSquare, Check, ShieldCheck } from 'lucide-react'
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
  const inputRef = useRef()
  const follow = useRef(true)

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  useEffect(() => {
    if (follow.current && log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, busy])

  function mention(name) {
    if (!user) return
    const tag = `@${name} `
    if (tag.length + text.length > 300) return
    setText(prev => prev.startsWith(tag) ? prev : tag + prev)
    inputRef.current?.focus({ preventScroll: true })
  }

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

  return (
    <section className="card convoCard">
      <div className="convoHead">
        <MessagesSquare />
        <div>
          <h2>Fan chat</h2>
          <p>Live fan-to-fan chatroom — syncs instantly with other fans online. For instant AI stats, <Link to="/ask">ask Krikbuzz AI →</Link></p>
        </div>
      </div>

      <div
        className="convoStream"
        ref={log}
        role="log"
        aria-label="Fan messages"
        onScroll={({ currentTarget: el }) => { follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40 }}
      >
        {!messages ? <small>Loading conversation…</small> : !messages.length ? (
          <div className="convoEmpty">
            <MessagesSquare />
            <h3>Start the conversation</h3>
            <p>Cheer for a team or call the next shot.</p>
          </div>
        ) : (
          messages.map(m => {
            const mine = m.userId === user?.id
            return (
              <div className={'fanLine' + (mine ? ' outgoing' : '')} key={m._id}>
                {!mine && <span className="fanAvatar" aria-hidden="true">{m.name.slice(0, 1).toUpperCase()}</span>}
                <div style={{ maxWidth: '80%' }}>
                  <div className="byline">
                    {mine ? (
                      <strong>You</strong>
                    ) : (
                      <button type="button" className="mentionBtn" title={`Mention @${m.name}`} onClick={() => mention(m.name)}>
                        {m.name}
                      </button>
                    )}
                    <time dateTime={m.timestamp}>
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </time>
                    {mine && <Check size={14} aria-label="Sent" />}
                  </div>
                  <div className={'bubble' + (mine ? ' mine' : '')}>{m.text}</div>
                </div>
              </div>
            )
          })
        )}
      </div>

      <div className="composerBox">
        {busy && <small role="status">Checking your message…</small>}
        {error && <p role="alert" style={{ marginBottom: 6 }}>{error}</p>}
        {wait > 0 && <small style={{ display: 'block', marginBottom: 6 }}>Try again in {wait}s</small>}
        {user ? (
          <form className="composerForm" onSubmit={send}>
            <input
              ref={inputRef}
              aria-label="Message"
              placeholder="Send a message…"
              maxLength={300}
              value={text}
              readOnly={busy}
              onChange={e => setText(e.target.value)}
            />
            <button
              className="primary"
              aria-label="Send message"
              disabled={busy || Boolean(wait) || !text.trim() || status !== 'Connected'}
            >
              <Send size={17} />
            </button>
          </form>
        ) : (
          <Link className="primary" style={{ width: '100%' }} to="/login">Sign in to chat</Link>
        )}
        <p className="chatSafety"><ShieldCheck size={14} aria-hidden="true" /> Moderated chat · 5 messages per 10 seconds</p>
      </div>
    </section>
  )
}
