import { useState } from 'react'
import Chips from './Chips.jsx'
import { SYMPTOMS, RED_FLAGS, rank } from '../data/conditions.js'

export default function SymptomChecker() {
  const [sel, setSel] = useState([])
  const [results, setResults] = useState(null)
  const toggle = k => setSel(s => (s.includes(k) ? s.filter(x => x !== k) : [...s, k]))
  return (
    <section>
      <div className="card">
        <h2>What could be troubling you today?</h2>
        <Chips options={SYMPTOMS} selected={sel} onToggle={toggle} />
        <button className="btn" onClick={() => setResults(rank(sel))} disabled={!sel.length}>See possible causes</button>
      </div>
      {results && sel.some(k => RED_FLAGS.includes(k)) && <div className="alert">Short breath, chest pain or a stiff neck can be serious. Go to a hospital now or call 999.</div>}
      {results && !results.length && <div className="card">These symptoms do not match anything here. Please see a clinician.</div>}
      {results && results.map(r => (
        <div className="card res" key={r.name}>
          <h3>{r.name}</h3>
          <div className="bar"><i style={{ width: r.pct + '%' }} /></div>
          <p className="mute">Match with your symptoms: {r.pct}%</p>
          <p><b>Possible cause:</b> {r.why}</p>
          <p><b>What you can do:</b> {r.tx}</p>
        </div>
      ))}
      <div className="disc">This is a guide, not a doctor. If symptoms are severe, getting worse or last more than a few days, see a clinician.</div>
    </section>
  )
}
