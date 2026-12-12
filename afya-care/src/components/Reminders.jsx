import { useState } from 'react'
import { api } from '../api.js'

export default function Reminders({ name, meds, addMed, removeMed, onLogout }) {
  const [f, setF] = useState({ n: '', d: '', t: '08:00' })
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')

  const add = async () => {
    if (!f.n.trim()) return
    setMsg('')
    try {
      await addMed({ n: f.n.trim(), d: f.d.trim(), t: f.t })
      setF({ ...f, n: '', d: '' })
    } catch (e) {
      setMsg(e.message)
    }
    try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission() } catch { /* unsupported */ }
  }
  const remove = async id => {
    try { await removeMed(id) } catch (e) { setMsg(e.message) }
  }
  const del = async () => {
    setMsg('')
    try {
      await api('/me/', { method: 'DELETE', body: { password: pw } })
      onLogout()
    } catch (e) {
      setMsg(e.message)
    }
  }

  return (
    <section>
      {msg && <div className="alert">{msg}</div>}
      <div className="card">
        <h2>Medicine reminders</h2>
        <label htmlFor="mn">Medicine</label><input id="mn" value={f.n} onChange={e => setF({ ...f, n: e.target.value })} />
        <label htmlFor="md">Dose (as on your prescription)</label><input id="md" value={f.d} onChange={e => setF({ ...f, d: e.target.value })} />
        <label htmlFor="mt">Time each day</label><input id="mt" type="time" value={f.t} onChange={e => setF({ ...f, t: e.target.value })} />
        <button className="btn" onClick={add}>Add reminder</button>
        {!meds.length && <p className="mute">No reminders yet.</p>}
        {meds.map(m => (
          <div className="row" key={m.id}>
            <span><b>{m.n}</b> {m.d}<br /><span className="mute">Daily at {m.t}</span></span>
            <button className="chip" onClick={() => remove(m.id)}>Remove</button>
          </div>
        ))}
      </div>
      <div className="card">
        <h2>Account</h2>
        <p>Signed in as <b>{name}</b></p>
        <button className="btn alt" onClick={onLogout}>Log out</button>
        <h3 style={{ marginTop: 20 }}>Delete my account</h3>
        <p className="mute">This permanently deletes your account and all your saved data. Type your password to confirm.</p>
        <label htmlFor="dp">Password</label>
        <input id="dp" type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="current-password" />
        <button className="btn alt" onClick={del} disabled={!pw}>Delete my account and data</button>
      </div>
    </section>
  )
}