import { useEffect, useState } from 'react'

export default function InstallPrompt() {
  const [prompt, setPrompt] = useState(null)
  useEffect(() => {
    function ready(event) {
      event.preventDefault()
      setPrompt(event)
    }
    window.addEventListener('beforeinstallprompt', ready)
    return () => window.removeEventListener('beforeinstallprompt', ready)
  }, [])
  return prompt && <button className="mb-4" onClick={() => {
    prompt.prompt()
    setPrompt(null)
  }}>Install Krikbuzz Live</button>
}
