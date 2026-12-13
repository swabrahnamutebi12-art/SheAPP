const P = {
  home: <path d="M3 11l9-8 9 8M5 10v10h14V10" />,
  pulse: <path d="M3 12h4l2-6 4 12 2-6h6" />,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  pill: <g transform="rotate(-45 12 12)"><rect x="2" y="8.5" width="20" height="7" rx="3.5" /><path d="M12 8.5v7" /></g>,
  cross: <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" />,
  flower: <><circle cx="12" cy="12" r="2.5" />{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="12" cy="6" rx="2.5" ry="3.5" transform={`rotate(${a} 12 12)`} />)}</>,
}

export default function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  )
}