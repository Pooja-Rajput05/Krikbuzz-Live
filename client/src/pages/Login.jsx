import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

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
      navigate('/match', { replace: true })
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  return <div className="gate">
    <div className="gateArt"><small>T20 · Fan access</small><div>See you<br/><i>in the stands.</i></div></div>
    <form className="auth stack" onSubmit={submit}>
    <small className="eyebrow">Fan account</small>
    <h1>{signup ? 'Join Krikbuzz' : 'Welcome back'}</h1>
    <p>{signup ? 'Make your first prediction and join the fan chat.' : 'Sign in to make predictions and follow your ranking.'}</p>
    {signup && <label>Display name<input name="name" autoComplete="nickname" maxLength={80} required /></label>}
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
    <div><label htmlFor="password">Password</label><div className="password"><input id="password" type={visible ? 'text' : 'password'} name="password" required minLength={8}
      autoComplete={signup ? 'new-password' : 'current-password'} />
      <button type="button" aria-label={visible ? 'Hide characters' : 'Show characters'} aria-pressed={visible}
        onClick={() => setVisible(v => !v)}>{visible ? <EyeOff/> : <Eye/>}</button></div></div>
    {signup && <p>Use at least 8 characters and at most 72 bytes.</p>}
    {error && <p role="alert">{error}</p>}
    <button className="primary" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}<ArrowRight/></button>
    <Link to={signup ? '/login' : '/signup'}>{signup ? 'Already registered? Sign in' : 'New fan? Create account'}</Link>
  </form></div>
}
