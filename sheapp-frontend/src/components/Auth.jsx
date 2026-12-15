import { useState } from 'react'
import { login, register } from '../api.js'
import Logo from './Logo.jsx'

export default function Auth({ onDone }) {
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const change = k => e => setF({ ...f, [k]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      if (mode === 'register') await register(f.name.trim(), f.email, f.password)
      await login(f.email, f.password)
      onDone()
    } catch (ex) {
      setErr(ex.message)
    }
    setBusy(false)
  }

  const isNew = mode === 'register'
  return (
    <div className="app">
      <header className="top">
        <Logo />
        <h1>{isNew ? 'Create your account' : 'Hey there!'}</h1>
        <p className="sub">{isNew ? 'Keep your health notes safe and in sync' : 'Log in to continue'}</p>
      </header>
      <main>
        <form className="card" onSubmit={submit}>
          {isNew && (
            <>
              <label htmlFor="an">Your name</label>
              <input id="an" value={f.name} onChange={change('name')} autoComplete="name" required />
            </>
          )}
          <label htmlFor="ae">Email</label>
          <input id="ae" type="email" value={f.email} onChange={change('email')} autoComplete="email" required />
          <label htmlFor="ap">Password</label>
          <input id="ap" type="password" value={f.password} onChange={change('password')} autoComplete={isNew ? 'new-password' : 'current-password'} required />
          {isNew && <p className="mute">At least 8 characters. Avoid common passwords and all-number passwords.</p>}
          {err && <div className="alert">{err}</div>}
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Create account' : 'Log in'}</button>{' '}
          <button className="btn alt" type="button" onClick={() => { setMode(isNew ? 'login' : 'register'); setErr('') }}>
            {isNew ? 'I already have an account' : 'Create an account'}
          </button>
        </form>
      </main>
    </div>
  )
}