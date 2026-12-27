import VoiceInput from './VoiceInput'
import { useState, useRef, useEffect } from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { useMatchData } from '../../context/MatchContext'
import { api, demo } from '../../services/api'

export default function Ask() {
  const { match } = useMatchData()
  const card = match?.cards?.at(-1)
  const chasing = card?.target != null
  const prompts = chasing
    ? ['Who is the top scorer?', "What's the required run rate?", 'How many sixes?', 'Runs in the previous over?']
    : ['Who is the top scorer?', 'How many sixes?', 'Total fours so far?', 'Runs in the previous over?']

  const [question, setQuestion] = useState('')
  const [history, setHistory] = useState([])
  const log = useRef()
  const input = useRef()
  const latest = history.at(-1)
  const busy = Boolean(latest?.pending)

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [history])

  async function ask(text) {
    text = text.trim()
    if (!text || busy) return
    const turn = { text, id: Date.now() }
    const past = latest?.error && latest.text === text ? history.slice(0, -1) : history
    const previous = past.slice(-19)
    setHistory([...previous, { ...turn, pending: true }])
    setQuestion('')
    input.current?.focus({ preventScroll: true })
    try {
      const { answer } = await api(demo + '/ask', { question: text })
      setHistory([...previous, { ...turn, answer }])
    } catch (e) {
      setHistory([...previous, { ...turn, error: e.message }])
      setQuestion(text)
    }
  }

  return (
    <section className="card convoCard">
      <div className="convoHead">
        <Sparkles />
        <div>
          <h2>Ask the match</h2>
          <p>Answers grounded in this game’s live scorecard</p>
        </div>
      </div>

      <div className="convoStream" ref={log} role="log" aria-label="Conversation with Krikbuzz AI">
        {!latest && (
          <div className="convoEmpty">
            <Sparkles />
            <h3>What’s happening on the pitch?</h3>
            <p>Ask about leaders, boundaries, rates, or the last completed over.</p>
          </div>
        )}
        {history.map(item => (
          <div key={item.id}>
            <div className="bubble mine">{item.text}</div>
            <div className="aiReply">
              <Sparkles />
              <div>
                <strong>Krikbuzz AI</strong>
                {item.pending ? (
                  <p style={{ color: 'var(--muted)' }}>Checking the scorecard…</p>
                ) : item.error ? (
                  <p role="alert">{item.error}</p>
                ) : (
                  <p>{item.answer}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="promptGrid">
        {prompts.map(q => (
          <button key={q} type="button" disabled={busy} onClick={() => ask(q)}>{q}</button>
        ))}
      </div>

      <div className="composerBox">
        <form className="composerForm" onSubmit={e => { e.preventDefault(); ask(question) }}>
          <input
            ref={input}
            aria-label="Match question"
            placeholder="Ask a question about this game…"
            value={question}
            readOnly={busy}
            onChange={e => setQuestion(e.target.value)}
            maxLength={400}
          />
          <button aria-label="Ask question" className="primary" disabled={busy || !question.trim()}>
            <ArrowUp size={18} />
          </button>
        </form>
        <div style={{ marginTop: 8 }}>
          <VoiceInput onText={setQuestion} answer={latest?.answer} busy={busy} />
        </div>
      </div>
    </section>
  )
}
