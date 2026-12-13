import { useState } from 'react'
import Chips from './Chips.jsx'
import Discharge from './Discharge.jsx'
import { useLocalState } from '../utils/storage.js'
import { infoFor, nextPeriods, sameDay, TIPS } from '../utils/cycle.js'

const MOODS = [['Happy',' Happy'],['Calm',' Calm'],['Sad',' Sad'],['Irritable',' Irritable'],['Anxious',' Anxious'],['Tired',' Tired']]
const fmt = d => d.toDateString().slice(4)

function Calendar({ cfg, today }) {
  const [view, setView] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const y = view.getFullYear(), m = view.getMonth()
  const lead = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate()
  return (
    <>
      <div className="row">
        <button className="chip" onClick={() => setView(new Date(y, m - 1, 1))}>‹ Prev</button>
        <b>{view.toLocaleString('en', { month: 'long', year: 'numeric' })}</b>
        <button className="chip" onClick={() => setView(new Date(y, m + 1, 1))}>Next ›</button>
      </div>
      <div className="cal">
        {['S','M','T','W','T','F','S'].map((d, i) => <b key={i}>{d}</b>)}
        {Array.from({ length: lead }, (_, i) => <div key={'e' + i} />)}
        {Array.from({ length: days }, (_, i) => {
          const dt = new Date(y, m, i + 1, 12)
          const k = infoFor(cfg, dt).kind
          return <div key={i} className={[k, sameDay(dt, today) ? 't' : ''].join(' ')}>{i + 1}</div>
        })}
      </div>
      <p className="mute">Rose: period · Light purple: fertile · Dark purple: ovulation · Outline: today. Predictions assume a regular cycle.</p>
    </>
  )
}

export default function Cycle() {
  const [cfg, setCfg] = useLocalState('cycle', null)
  const [moods, setMoods] = useLocalState('moods', [])
  const [form, setForm] = useState(cfg || { last: '', len: 28, per: 5 })
  const [err, setErr] = useState('')
  const today = new Date(); today.setHours(12, 0, 0, 0)
  const save = () => {
    const len = +form.len, per = +form.per
    if (!form.last || len < 21 || len > 40 || per < 2 || per > 10) { setErr('Enter the first day of your last period, a cycle length of 21–40 days and a period length of 2–10 days.'); return }
    setErr(''); setCfg({ last: form.last, len, per })
  }
  const info = cfg && infoFor(cfg, today)
  const next = cfg && nextPeriods(cfg, today)
  return (
    <section className="fem">
      <div className="card">
        <h2>Cycle setup</h2>
        <label htmlFor="lp">First day of your last period</label><input id="lp" type="date" value={form.last} onChange={e => setForm({ ...form, last: e.target.value })} />
        <label htmlFor="cl">Cycle length (days)</label><input id="cl" type="number" value={form.len} onChange={e => setForm({ ...form, len: e.target.value })} />
        <label htmlFor="pl">Period length (days)</label><input id="pl" type="number" value={form.per} onChange={e => setForm({ ...form, per: e.target.value })} />
        <button className="btn" onClick={save}>Save and predict</button>
        {err && <div className="alert">{err}</div>}
      </div>
      {cfg && (
        <div className="card">
          <div className="phase"><b>Day {info.day} · {info.phase} phase</b><p>{TIPS[info.phase]}</p></div>
          <p><b>Next periods:</b> {next.map(fmt).join(', ')}.</p>
          <Calendar cfg={cfg} today={today} />
        </div>
      )}
      <div className="card">
        <h2>Let's check your mood</h2>
        <Chips options={MOODS} selected={[]} onToggle={k => setMoods([{ d: fmt(new Date()), k }, ...moods].slice(0, 7))} />
        {!!moods.length && <p className="mute">Recent: {moods.map(x => `${x.d} – ${x.k}`).join('; ')}. Low mood lasting 2+ weeks is worth talking to a clinician about.</p>}
      </div>
      <Discharge />
    </section>
  )
}
