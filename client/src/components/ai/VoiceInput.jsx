import { Mic, Square, Volume2 } from 'lucide-react'
import { useVoiceRecognition } from '../../hooks/useVoiceRecognition'

export default function VoiceInput({ onText, answer, busy }) {
  const { supported, listening, error, toggle } = useVoiceRecognition(onText)
  function speak() {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(answer)
    utterance.lang = 'en-IN'
    window.speechSynthesis.speak(utterance)
  }
  return <div>
    <div className="flex flex-wrap gap-2">
      {supported && <button disabled={busy} onClick={toggle} aria-pressed={listening}>
        {listening ? <><Square className="motion-safe:animate-pulse"/>Stop listening</> : <><Mic/>Dictate question</>}
      </button>}
      {answer && window.speechSynthesis && <button disabled={listening} onClick={speak}><Volume2/>Read answer</button>}
    </div>
    <p role="status">{error || (listening ? 'Listening… Review the text before sending.' :
      !supported ? 'Voice input unavailable in this browser. Type above.' : '')}</p>
  </div>
}
