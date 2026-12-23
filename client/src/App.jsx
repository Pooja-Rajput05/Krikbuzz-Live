import { useEffect, useState } from 'react'

export default function App() {
  const [status, setStatus] = useState('Checking API connection…')

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch('/api/health', { signal: AbortSignal.timeout(8000) })
        const healthy = response.ok && (await response.json()).status === 'ok'
        setStatus(healthy ? 'API connected' : 'API unavailable')
      } catch {
        setStatus('API unavailable')
      }
    }
    checkHealth()
  }, [])

  return (
    <main className="grid min-h-dvh place-items-center bg-slate-950 px-6 text-white">
      <section className="w-full max-w-xl border-l-4 border-emerald-400 pl-6">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-emerald-300">Cricket match centre</p>
        <h1 className="my-5 text-5xl font-black tracking-tight sm:text-7xl">
          Krikbuzz <span className="italic text-emerald-400">Live</span>
        </h1>
        <p role="status" className="text-sm text-slate-300">{status}</p>
      </section>
    </main>
  )
}
