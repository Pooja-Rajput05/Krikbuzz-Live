import { Bell, BellRing } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, demo } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export default function WicketAlerts() {
  const { user } = useAuth()
  const [config, setConfig] = useState()
  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    if (!user || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return
    let active = true
    async function load() {
      const { publicKey } = await api(demo + '/push')
      if (!publicKey) return
      const { pushManager } = await navigator.serviceWorker.ready
      const current = await pushManager.getSubscription()
      if (active) {
        setConfig({ publicKey, pushManager })
        setEnabled(!!current)
      }
    }
    load().catch(() => { if (active) setError('Cannot check wicket alerts.') })
    return () => { active = false }
  }, [user])
  async function toggle() {
    setBusy(true)
    setError('')
    try {
      if (!enabled && await Notification.requestPermission() !== 'granted') {
        setError('Allow notifications in your browser to receive wicket alerts.')
        return
      }
      const current = await config.pushManager.getSubscription()
      if (enabled) {
        if (current) {
          await api(demo + '/push', {enabled:false, endpoint:current.endpoint})
          await current.unsubscribe()
        }
        setEnabled(false)
      } else {
        const sub = current || await config.pushManager.subscribe({
          userVisibleOnly:true, applicationServerKey:config.publicKey
        })
        try { await api(demo + '/push', sub.toJSON()) }
        catch (e) {
          if (!current) await sub.unsubscribe()
          throw e
        }
        setEnabled(true)
      }
    } catch { setError('Could not change wicket alerts. Please retry.') }
    finally { setBusy(false) }
  }
  if (!user || (!config && !error)) return null
  return <div>
    {config && <button aria-pressed={enabled} disabled={busy} onClick={toggle}>
      {enabled ? <BellRing aria-hidden="true"/> : <Bell aria-hidden="true"/>}
      Wicket alerts {enabled ? 'on' : 'off'}
    </button>}
    {error && <p role="alert">{error}</p>}
  </div>
}
