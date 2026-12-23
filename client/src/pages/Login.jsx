import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login({ signup = false }) {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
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
  return <form className="panel auth stack" onSubmit={submit}>
    <small>FAN ACCOUNT</small>
    <h1>{signup ? 'Join Krikbuzz' : 'Welcome back'}</h1>
    {signup && <label>Display name<input name="name" autoComplete="nickname" maxLength={80} required /></label>}
    <label>Email<input name="email" type="email" autoComplete="email" required /></label>
    <label>Password<input type="password" name="password" required minLength={8}
      autoComplete={signup ? 'new-password' : 'current-password'} /></label>
    {signup && <p>Use at least 8 characters and at most 72 bytes.</p>}
    {error && <p role="alert">{error}</p>}
    <button className="primary" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}</button>
    <Link to={signup ? '/login' : '/signup'}>{signup ? 'Already registered? Sign in' : 'New fan? Create account'}</Link>
  </form>
}
