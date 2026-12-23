import VoiceInput from './VoiceInput'
import { useState } from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { api, demo } from '../../services/api'

export default function Ask() {
  const [question, setQuestion] = useState('')
  const [history, setHistory] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function ask(text) {
    if (!text.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      const { answer } = await api(demo + '/ask', { question: text })
      setHistory(old => [{ text, answer }, ...old].slice(0,20))
      setQuestion('')
    } catch (e) {
      setError(e.message)
      setQuestion(text)
    } finally {
      setBusy(false)
    }
  }
  return <div className="stack">
    <h2><Sparkles/>Ask the match</h2>
    <div className="flex flex-wrap gap-2">{['Who is the top scorer?', 'How many sixes?', 'Runs in the previous over?'].map(q =>
      <button key={q} disabled={busy} onClick={() => ask(q)}>{q}</button>)}</div>
    <VoiceInput onText={setQuestion} answer={!error && history[0]?.answer} busy={busy}/>
    <form className="inlineForm" onSubmit={e => { e.preventDefault(); ask(question) }}>
      <input aria-label="Match question" placeholder="Ask about this game…" value={question} disabled={busy}
        onChange={e => setQuestion(e.target.value)} maxLength={400}/>
      <button aria-label="Ask question" className="primary" disabled={busy || !question.trim()}><ArrowUp/></button>
    </form>
    {error && <p role="alert">{error}</p>}
    <div role="status">{busy && 'Checking match data…'}</div>
    <div className="scroll" aria-live="polite">{history.map((item,i) =>
      <div className="answer" key={i}><strong>{item.text}</strong><p>{item.answer}</p></div>)}</div>
  </div>
}
