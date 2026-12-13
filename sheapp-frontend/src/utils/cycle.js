const DAY = 864e5
export const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const sameDay = (a, b) => a.toDateString() === b.toDateString()
export const TIPS = {
  Menstrual: 'Your period. Rest, stay warm and drink water. Iron-rich foods like beans and greens help.',
  Follicular: 'Energy often rises. A good time for harder work or exercise.',
  'Fertile window': 'Pregnancy is most likely in these days.',
  Ovulation: 'The egg is released around now. Pregnancy chance is highest.',
  Luteal: 'Mood swings, bloating and tender breasts are common before your period.',
}
// cfg = { last: 'YYYY-MM-DD', len, per }. Assumes a regular cycle.
export function infoFor(cfg, date) {
  const diff = Math.round((date - parseDate(cfg.last)) / DAY)
  const day = ((diff % cfg.len) + cfg.len) % cfg.len + 1
  const ov = cfg.len - 14
  let phase = 'Luteal', kind = ''
  if (day <= cfg.per) { phase = 'Menstrual'; kind = 'p' }
  else if (day >= ov - 1 && day <= ov + 1) { phase = day === ov ? 'Ovulation' : 'Fertile window'; kind = day === ov ? 'o' : 'f' }
  else if (day < ov - 1) phase = 'Follicular'
  return { day, phase, kind }
}
export function nextPeriods(cfg, today, n = 3) {
  const { day } = infoFor(cfg, today)
  const first = new Date(today.getTime() + (cfg.len - day + 1) * DAY)
  return Array.from({ length: n }, (_, i) => new Date(first.getTime() + i * cfg.len * DAY))
}
