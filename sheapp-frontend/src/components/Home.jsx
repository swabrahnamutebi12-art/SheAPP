import { useState } from 'react'
import { useLocalState } from '../utils/storage.js'
import { infoFor } from '../utils/cycle.js'
import Chips from './Chips.jsx'
import Icon from './Icon.jsx'

const GOAL = 8
const MOODS = ['Great', 'Okay', 'Tired', 'Stressed', 'Unwell']

function Drop({ filled }) {
  return (
    <svg width="26" height="32" viewBox="0 0 24 24" aria-hidden="true" className={'drop' + (filled ? ' on' : '')}>
      <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
    </svg>
  )
}

function suggest(mood, hour, phase) {
  const list = []
  if (mood === 'Unwell') list.push(['Check your symptoms', 'Tell the app what you feel and see possible causes.', 'check'])
  if (mood === 'Stressed') list.push(['Slow breathing', 'Breathe in for 4 counts, hold for 4, out for 6. Repeat 5 times.'], ['Short walk', 'Ten minutes outside can calm your mind.'])
  if (mood === 'Tired') list.push(['Short rest', 'A 20 minute rest, then a glass of water.'], ['Light stretching', 'Gentle neck and shoulder stretches wake the body up.'])
  if (mood === 'Great') list.push(['Move your body', 'A brisk walk or a dance while the energy is high.'], ['Call a friend', 'Share the good mood with someone.'])
  if (mood === 'Okay') list.push(['Take a short walk', 'Fresh air often lifts an average day.'], ['Do one thing you enjoy', 'Music, a hobby or a favourite snack.'])
  if (hour >= 20) list.push(['Wind down', 'Switch off screens 30 minutes before bed for better sleep.'])
  else if (hour < 11) list.push(['Eat a proper breakfast', 'It gives you steady energy for the day.'])
  else list.push(['Eat something balanced', 'Add vegetables or fruit to your next meal.'])
  if (phase === 'Menstrual') list.push(['Be gentle with yourself', 'Rest, keep warm, and eat iron-rich foods like beans and greens.'])
  if (phase === 'Luteal') list.push(['Ease pre-period symptoms', 'Cut back on salt and caffeine, and take a gentle walk.'])
  return list.slice(0, 4)
}

export default function Home({ name, setName, go }) {
  const [water, setWater] = useLocalState('water', { date: '', count: 0 })
  const [notes, setNotes] = useLocalState('notes', [])
  const [mood, setMood] = useLocalState('dayMood', { date: '', v: '' })
  const [cycle] = useLocalState('cycle', null)
  const [draft, setDraft] = useState('')
  const [nm, setNm] = useState('')
  const today = new Date().toDateString()
  const h = new Date().getHours()
  const count = water.date === today ? water.count : 0
  const setCount = n => setWater({ date: today, count: Math.max(0, Math.min(12, n)) })
  const m = mood.date === today ? mood.v : ''
  const expected = Math.min(GOAL, Math.max(0, Math.floor((h - 7) / 2) + 1))
  const behind = expected - count
  const noon = new Date(); noon.setHours(12, 0, 0, 0)
  const phase = cycle ? infoFor(cycle, noon).phase : ''
  const ideas = suggest(m, h, phase)
  const addNote = () => {
    if (!draft.trim()) return
    setNotes([{ id: Date.now(), t: draft.trim() }, ...notes])
    setDraft('')
  }

  return (
    <section>
      {!name && (
        <div className="card">
          <h2>Welcome</h2>
          <label htmlFor="who">What should I call you?</label>
          <input id="who" value={nm} onChange={e => setNm(e.target.value)} placeholder="Your name" />
          <button className="btn" onClick={() => nm.trim() && setName(nm.trim())}>Save</button>
        </div>
      )}

      {behind > 0 && count < GOAL && (
        <div className="nudge">Time for a glass of water{name ? ', ' + name : ''}. You are {behind} glass{behind > 1 ? 'es' : ''} behind today.</div>
      )}

      <div className="card">
        <h2>Water today</h2>
        <p className="mute">{count} of {GOAL} glasses</p>
        <div className="drops">
          {Array.from({ length: Math.max(GOAL, count) }, (_, i) => <Drop key={i} filled={i < count} />)}
        </div>
        {count >= GOAL && <div className="ok">Goal reached. Well done{name ? ', ' + name : ''}!</div>}
        <button className="btn" onClick={() => setCount(count + 1)}>I drank a glass</button>{' '}
        <button className="btn alt" onClick={() => setCount(count - 1)}>Undo</button>
      </div>

      <div className="card">
        <h2>How is your day going?</h2>
        <Chips options={MOODS.map(x => [x, x])} selected={m ? [m] : []} onToggle={k => setMood({ date: today, v: k })} />
        {!m && <p className="mute">Pick one to get ideas that fit how you feel and the time of day.</p>}
               {m && <h3 style={{ marginTop: 16 }}>Ideas for you</h3>}
        {m && ideas.map(([t, d, target]) => (
          <div className="idea" key={t}>
            <span><b>{t}</b><br /><span className="mute">{d}</span></span>
            {target && <button className="chip" onClick={() => go(target)}>Open</button>}
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Notes</h2>
        <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write a note or reminder" aria-label="New note" />
        <button className="btn alt" onClick={addNote}>Add note</button>
        {notes.map(n => (
          <div className="row" key={n.id}>
            <span>{n.t}</span>
            <button className="chip" onClick={() => setNotes(notes.filter(x => x.id !== n.id))}>Remove</button>
          </div>
        ))}
      </div>

      <div className="quick">
        <button className="qbtn" onClick={() => go('scan')}><Icon name="camera" size={20} /> Skin scan</button>
        <button className="qbtn b" onClick={() => go('meds')}><Icon name="pill" size={20} /> Medicines</button>
      </div>
    </section>
  )
}