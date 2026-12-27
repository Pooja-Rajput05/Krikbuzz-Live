import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BrandMark } from '../components/layout/Header'

export default function Login({ signup = false }) {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget))
      await signIn(signup ? 'signup' : 'login', fields)
      navigate('/', { replace: true })
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  return (
    <div className="authStage">
      <div className="authCard">
        <div className="authCrest">
          <BrandMark />
          <h1>{signup ? 'Join the Arena' : 'Welcome back'}</h1>
          <p>{signup ? 'Create your fan profile to predict & chat live.' : 'Sign in to lock predictions and check your rank.'}</p>
        </div>

        <div className="authSwitcher" role="tablist" aria-label="Account mode">
          <Link to="/login" className={!signup ? 'active' : ''} role="tab" aria-selected={!signup}>Sign in</Link>
          <Link to="/signup" className={signup ? 'active' : ''} role="tab" aria-selected={signup}>Create account</Link>
        </div>

        <form className="authFields" onSubmit={submit}>
          {signup && (
            <label>
              Display name
              <input name="name" placeholder="e.g. ViratFan18" autoComplete="nickname" maxLength={80} required />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
          </label>
          <div>
            <label htmlFor="password">Password</label>
            <div className="password">
              <input
                id="password"
                type={visible ? 'text' : 'password'}
                name="password"
                placeholder="At least 8 characters"
                required
                minLength={8}
                autoComplete={signup ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                aria-label={visible ? 'Hide characters' : 'Show characters'}
                aria-pressed={visible}
                onClick={() => setVisible(v => !v)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="primary" style={{ width: '100%', marginTop: 4 }} disabled={busy}>
            {busy ? 'Please wait…' : signup ? 'Create fan account' : 'Sign in'}
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
    </div>
  )
}
