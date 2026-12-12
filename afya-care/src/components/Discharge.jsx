import { useState } from 'react'
import Chips from './Chips.jsx'
import { assess } from '../utils/discharge.js'
const COLOURS = [['clear','Clear'],['white','White or milky'],['yellow','Yellow'],['green','Green'],['grey','Grey'],['brown','Brown'],['red','Red or pink']]
const TEXTURES = [['watery','Watery'],['stretchy','Stretchy, like egg white'],['creamy','Creamy'],['clumpy','Thick and clumpy'],['frothy','Frothy']]
const SMELLS = [['none','None or mild'],['fishy','Fishy'],['foul','Strong or foul']]
const FLAGS = [['itch','Itching'],['burn','Burning'],['pain','Pelvic pain'],['fever','Fever']]
const Select = ({ id, label, opts, value, onChange }) => (
  <><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={e => onChange(e.target.value)}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></>
)
export default function Discharge() {
  const [v, setV] = useState({ colour: 'clear', texture: 'watery', smell: 'none' })
  const [flags, setFlags] = useState([])
  const [res, setRes] = useState(null)
  return (
    <div className="card">
      <h2>Describe your discharge</h2>
      <Select id="dc" label="Colour" opts={COLOURS} value={v.colour} onChange={x => setV({ ...v, colour: x })} />
      <Select id="dt" label="Texture" opts={TEXTURES} value={v.texture} onChange={x => setV({ ...v, texture: x })} />
      <Select id="ds" label="Smell" opts={SMELLS} value={v.smell} onChange={x => setV({ ...v, smell: x })} />
      <Chips options={FLAGS} selected={flags} onToggle={k => setFlags(f => (f.includes(k) ? f.filter(x => x !== k) : [...f, k]))} />
      <button className="btn" onClick={() => setRes(assess({ ...v, flags }))}>Check</button>
      {res && (res.level === 0
        ? <div className="ok"><b>This looks normal.</b> Clear, white or stretchy discharge without smell or itching is usually healthy and changes through the cycle.</div>
        : <><div className="alert"><b>{res.level === 2 ? 'See a clinician soon.' : 'Worth getting checked.'}</b> {res.why.join('; ')}.</div><p className="mute">Avoid douching and herbal washes. A clinic can test and treat it.</p></>)}
    </div>
  )
}
