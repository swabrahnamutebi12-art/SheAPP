export default function Chips({ options, selected, onToggle }) {
  return (
    <div className="chips">
      {options.map(([k, label]) => (
        <button key={k} type="button" className="chip" aria-pressed={selected.includes(k)} onClick={() => onToggle(k)}>{label}</button>
      ))}
    </div>
  )
}
