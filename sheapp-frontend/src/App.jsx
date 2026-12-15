import { useState, useEffect, useRef } from 'react'
import Home from './components/Home.jsx'
import SymptomChecker from './components/SymptomChecker.jsx'
import SkinScan from './components/SkinScan.jsx'
import Reminders from './components/Reminders.jsx'
import Cycle from './components/Cycle.jsx'
import Emergency from './components/Emergency.jsx'
import Auth from './components/Auth.jsx'
import Icon from './components/Icon.jsx'
import Logo from './components/Logo.jsx'
import Splash from './components/Splash.jsx'
import { api, tokens } from './api.js'
import { useLocalState } from './utils/storage.js'

const TABS = [['home','home','Home'],['check','pulse','Check'],['scan','camera','Scan'],['meds','pill','Meds'],['cycle','flower','Cycle'],['sos','cross','SOS']]
const TITLES = {
  check: ['Symptom check', 'Tell us how you feel'],
  scan: ['Skin scan', 'Capture a rash or skin change'],
  meds: ['Medicines', 'Never miss a dose'],
  cycle: ['Cycle and wellness', 'Your body, your rhythm'],
  sos: ['Emergency', 'Fast help when you need it'],
}
const THEME = { cycle: '#ff2d87', sos: '#a8372a' }
const greet = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}
const cachedUser = () => { try { return JSON.parse(localStorage.getItem('me')) } catch { return null } }

export default function App() {
  const [tab, setTab] = useState('home')
  const [user, setUser] = useState(() => (tokens.access() || tokens.refresh() ? cachedUser() || undefined : null))
  const [meds, setMeds] = useLocalState('meds', [])
  const [gone, setGone] = useLocalState('medsGone', [])
  const [banner, setBanner] = useState('')
  const [splash, setSplash] = useState(true)
  const fired = useRef(new Set())
  const syncing = useRef(false)
  const syncRef = useRef(() => {})
  const name = user ? user.name : ''
  const go = t => { setTab(t); window.scrollTo(0, 0) }

  // Only a rejected login signs the user out. Being offline never does.
  const loadUser = () => api('/me/').then(setUser).catch(e => {
    if (e.status === 401) { tokens.clear(); setUser(null) } else setUser(u => u || null)
  })

  // Medicines are saved on the phone first and synced to the server when online.
  const syncMeds = async () => {
    if (!user || !navigator.onLine || syncing.current) return
    syncing.current = true
    try {
      const doneGone = []
      for (const sid of gone) {
        try { await api(`/medicines/${sid}/`, { method: 'DELETE' }); doneGone.push(sid) }
        catch (e) { if (e.status === 404) doneGone.push(sid); else throw e }
      }
      const assigned = new Map()
      for (const m of meds) {
        if (!m.sid) {
          const r = await api('/medicines/', { method: 'POST', body: { name: m.n, dose: m.d, time: m.t } })
          assigned.set(m.id, r.id)
        }
      }
      const server = await api('/medicines/')
      const ids = new Set(server.map(s => s.id))
      setMeds(cur => {
        const merged = cur
          .map(m => (!m.sid && assigned.has(m.id) ? { ...m, sid: assigned.get(m.id) } : m))
          .filter(m => !m.sid || ids.has(m.sid))
        const have = new Set(merged.map(m => m.sid))
        server.forEach(s => {
          if (!have.has(s.id)) merged.push({ id: 's' + s.id, sid: s.id, n: s.name, d: s.dose, t: s.time.slice(0, 5) })
        })
        return merged
      })
      setGone(g => g.filter(s => !doneGone.includes(s)))
    } catch { /* offline or server problem: try again later */ }
    syncing.current = false
  }
  syncRef.current = syncMeds

  const addMed = async m => { setMeds([...meds, { id: 'l' + Date.now(), sid: null, n: m.n, d: m.d, t: m.t }]) }
  const removeMed = async id => {
    const m = meds.find(x => x.id === id)
    if (m && m.sid) setGone([...gone, m.sid])
    setMeds(meds.filter(x => x.id !== id))
  }
  const setName = async n => {
    setUser(u => ({ ...u, name: n }))
    try { await api('/me/', { method: 'PATCH', body: { name: n } }) } catch { /* name changes on this device only */ }
  }
  const logout = () => { tokens.clear(); setUser(null); setMeds([]); setGone([]); setTab('home') }

  useEffect(() => { if (tokens.access() || tokens.refresh()) loadUser(); else setUser(null) }, [])
  useEffect(() => {
    try {
      if (user) localStorage.setItem('me', JSON.stringify(user))
      else if (user === null) localStorage.removeItem('me')
    } catch { /* storage unavailable */ }
  }, [user])
  useEffect(() => { syncRef.current() }, [meds.length, gone.length, user && user.id])
  useEffect(() => {
    const on = () => syncRef.current()
    window.addEventListener('online', on)
    return () => window.removeEventListener('online', on)
  }, [])
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1800)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    const color = user ? THEME[tab] || '#0d9488' : '#0d9488'
    const m = document.querySelector('meta[name="theme-color"]')
    if (m) m.setAttribute('content', color)
  }, [tab, user])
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

  if (splash || user === undefined) return <Splash />
  if (user === null) return <Auth onDone={loadUser} />

  const [title, sub] = tab === 'home'
    ? [`${greet()}${name ? ', ' + name : ''}`, 'What could be troubling you today?']
    : TITLES[tab]

  return (
    <div className="app">
      <header className={'top' + (tab === 'cycle' ? ' rose' : tab === 'sos' ? ' red' : '')}>
        {tab === 'home' && <Logo />}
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