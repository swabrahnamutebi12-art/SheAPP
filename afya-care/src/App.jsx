import { useState, useEffect, useRef } from 'react'
import Home from './components/Home.jsx'
import SymptomChecker from './components/SymptomChecker.jsx'
import SkinScan from './components/SkinScan.jsx'
import Reminders from './components/Reminders.jsx'
import Cycle from './components/Cycle.jsx'
import Emergency from './components/Emergency.jsx'
import Auth from './components/Auth.jsx'
import Icon from './components/Icon.jsx'
import { api, tokens } from './api.js'

const TABS = [['home','home','Home'],['check','pulse','Check'],['scan','camera','Scan'],['meds','pill','Meds'],['cycle','flower','Cycle'],['sos','cross','SOS']]
const TITLES = {
  check: ['Symptom check', 'Tell us how you feel'],
  scan: ['Skin scan', 'Capture a rash or skin change'],
  meds: ['Medicines', 'Never miss a dose'],
  cycle: ['Cycle and wellness', 'Your body, your rhythm'],
  sos: ['Emergency', 'Fast help when you need it'],
}
const greet = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function App() {
  const [tab, setTab] = useState('home')
  const [user, setUser] = useState(undefined)
  const [meds, setMeds] = useState([])
  const [banner, setBanner] = useState('')
  const fired = useRef(new Set())
  const name = user ? user.name : ''
  const go = t => { setTab(t); window.scrollTo(0, 0) }

  const loadUser = () => api('/me/').then(setUser).catch(() => { tokens.clear(); setUser(null) })
  const loadMeds = () => api('/medicines/')
    .then(list => setMeds(list.map(m => ({ id: m.id, n: m.name, d: m.dose, t: m.time.slice(0, 5) }))))
    .catch(() => {})
  const addMed = async m => {
    await api('/medicines/', { method: 'POST', body: { name: m.n, dose: m.d, time: m.t } })
    await loadMeds()
  }
  const removeMed = async id => {
    await api(`/medicines/${id}/`, { method: 'DELETE' })
    await loadMeds()
  }
  const setName = async n => setUser(await api('/me/', { method: 'PATCH', body: { name: n } }))
  const logout = () => { tokens.clear(); setUser(null); setMeds([]); setTab('home') }

  useEffect(() => { if (tokens.access()) loadUser(); else setUser(null) }, [])
  useEffect(() => { if (user) loadMeds() }, [user && user.id])
  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date()
      const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
      meds.forEach(m => {
        const key = m.id + d.toDateString()
        if (m.t === hm && !fired.current.has(key)) {
          fired.current.add(key)
          const msg = `${name ? name + ', it’s' : 'It’s'} time to take ${m.n} ${m.d}`
          setBanner(msg)
          try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Medicine reminder', { body: msg }) } catch { /* unsupported */ }
        }
      })
    }, 20000)
    return () => clearInterval(id)
  }, [meds, name])

  if (user === undefined) return <div className="app"><p style={{ padding: 24 }}>Loading…</p></div>
  if (user === null) return <Auth onDone={loadUser} />

  const [title, sub] = tab === 'home'
    ? [`${greet()}${name ? ', ' + name : ''}`, 'What could be troubling you today?']
    : TITLES[tab]

  return (
    <div className="app">
      <header className={'top' + (tab === 'cycle' ? ' rose' : tab === 'sos' ? ' red' : '')}>
        {tab === 'home' && <p className="brand">SheAPP</p>}
        <h1>{title}</h1>
        <p className="sub">{sub}</p>
      </header>
      <main key={tab}>
        {banner && <button className="alert" onClick={() => setBanner('')}>{banner} (tap to dismiss)</button>}
        {tab === 'home' && <Home name={name} setName={setName} go={go} />}
        {tab === 'check' && <SymptomChecker />}
        {tab === 'scan' && <SkinScan />}
        {tab === 'meds' && <Reminders name={name} meds={meds} addMed={addMed} removeMed={removeMed} onLogout={logout} />}
        {tab === 'cycle' && <Cycle />}
        {tab === 'sos' && <Emergency />}
      </main>
      <nav role="tablist">
        {TABS.map(([k, icon, label]) => (
          <button key={k} role="tab" data-t={k} aria-selected={tab === k} onClick={() => go(k)}>
            <span><Icon name={icon} size={20} /></span>{label}
          </button>
        ))}
      </nav>
    </div>
  )
}