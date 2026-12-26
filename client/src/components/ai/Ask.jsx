import VoiceInput from './VoiceInput'
import { useState, useRef, useEffect } from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { api, demo } from '../../services/api'

const prompts = ['Who is the top scorer?', 'How many sixes?', 'Runs in the previous over?']

export default function Ask() {
  const [question, setQuestion] = useState('')
  const [history, setHistory] = useState([])
  const log = useRef()
  const input = useRef()
  const latest = history.at(-1)
  const busy = !!latest?.pending
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight
  }, [history])

  async function ask(text) {
    text = text.trim()
    if (!text || busy) return
    const turn = {text, id: Date.now()}
    const past = latest?.error && latest.text === text ? history.slice(0,-1) : history
    const previous = past.slice(-19)
    setHistory([...previous, {...turn, pending:true}])
    setQuestion('')
    input.current.focus({preventScroll:true})
    try {
      const { answer } = await api(demo + '/ask', { question: text })
      setHistory([...previous, {...turn, answer}])
    } catch (e) {
      setHistory([...previous, {...turn, error:e.message}])
      setQuestion(text)
    }
  }

  return <div className="conversation">
    <div className="threadTitle"><Sparkles/><div><h2>Ask the match</h2><p>Answers from this game’s scorecard</p></div></div>
    <div className="thread" ref={log} role="log" aria-label="Conversation with Krikbuzz AI">
      {!latest && <div className="welcome"><Sparkles/><h3>What’s happening on the pitch?</h3>
        <p>Ask about players, boundaries or the last over.</p></div>}
      {history.map(item => <div key={item.id} className="turn">
        <div className="bubble mine">{item.text}</div>
        <div className="reply"><Sparkles/><div><strong>Krikbuzz AI</strong>
          {item.pending ? <p className="thinking">Checking the scorecard…</p> :
            item.error ? <p role="alert">{item.error}</p> : <p>{item.answer}</p>}
        </div></div>
      </div>)}
    </div>
    <div className="prompts">{prompts.map(q =>
      <button key={q} disabled={busy} onClick={() => ask(q)}>{q}</button>)}</div>
    <div className="composer">
      <form className="inlineForm" onSubmit={e => { e.preventDefault(); ask(question) }}>
        <input ref={input} aria-label="Match question" placeholder="Ask about this game…" value={question} readOnly={busy}
          onChange={e => setQuestion(e.target.value)} maxLength={400}/>
        <button aria-label="Ask question" className="primary" disabled={busy || !question.trim()}><ArrowUp/></button>
      </form>
      <VoiceInput onText={setQuestion} answer={latest?.answer} busy={busy}/>
    </div>
  </div>
}
