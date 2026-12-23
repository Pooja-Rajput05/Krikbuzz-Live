import { useEffect, useRef, useState } from 'react'

export function useVoiceRecognition(onText) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const current = useRef(null)
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => {
    current.current?.abort()
    window.speechSynthesis?.cancel()
  }, [])
  function toggle() {
    if (current.current) return current.current.stop()
    setError('')
    try {
      window.speechSynthesis?.cancel()
      const mic = new Recognition()
      mic.lang = 'en-IN'
      mic.onresult = event => onText(event.results[0][0].transcript.slice(0, 400))
      mic.onerror = event => setError(event.error === 'not-allowed'
        ? 'Microphone access denied. Allow access or type your question.'
        : 'Voice input failed. Try again or type your question.')
      mic.onend = () => {
        current.current = null
        setListening(false)
      }
      mic.start()
      current.current = mic
      setListening(true)
    } catch {
      setError('Microphone unavailable. You can still type.')
    }
  }
  return { supported: Boolean(Recognition), listening, error, toggle }
}
