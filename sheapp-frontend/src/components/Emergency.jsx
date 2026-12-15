import { useState } from 'react'
import { useLocalState } from '../utils/storage.js'
import { useOnline } from '../utils/online.js'
import { EMERGENCY, HOSPITALS } from '../data/hospitals.js'

export default function Emergency() {
  const online = useOnline()
  const [mine, setMine] = useLocalState('hospitals', [])
  const [f, setF] = useState({ n: '', p: '' })
  const [msg, setMsg] = useState('')
  const add = () => { if (f.n.trim() && f.p.trim()) { setMine([...mine, { n: f.n.trim(), p: f.p.trim() }]); setF({ n: '', p: '' }) } }
  const tel = p => 'tel:' + p.replace(/[^0-9+]/g, '')
  const find = e => {
    if (!online) {
      e.preventDefault()
      setMsg('You are offline. Connect to the internet and try again to see hospital locations. The call buttons still work without data.')
    } else setMsg('')
  }
  return (
    <section>
      <div className="card">
        <h2>Emergency</h2>
        {EMERGENCY.map(e => <a key={e.phone} className="sos" href={tel(e.phone)}>Call {e.phone} ({e.label})</a>)}
      </div>
      <div className="card">
        <h2>Public hospitals</h2>
        {msg && <div className="alert">{msg}</div>}
        <p className="mute">Tap “Find” for directions and the current number, or save your own below.</p>
        {HOSPITALS.map(h => (
          <div className="row" key={h.name}><span>{h.name}</span>
            {h.phone
              ? <a href={tel(h.phone)}>{h.phone}</a>
              : <a href={'https://www.google.com/maps/search/' + encodeURIComponent(h.name + ' Uganda')} target="_blank" rel="noopener noreferrer" onClick={find}>Find</a>}
          </div>
        ))}
        {mine.map((h, i) => <div className="row" key={i}><span>{h.n}</span><a href={tel(h.p)}>{h.p}</a></div>)}
        <label htmlFor="hn">Add a hospital number</label>
        <input id="hn" placeholder="Hospital name" value={f.n} onChange={e => setF({ ...f, n: e.target.value })} />
        <input type="tel" aria-label="Phone number" placeholder="Phone number" value={f.p} onChange={e => setF({ ...f, p: e.target.value })} />
        <button className="btn alt" onClick={add}>Save contact</button>
      </div>
    </section>
  )
}