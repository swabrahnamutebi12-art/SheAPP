export function assess({ colour, texture, smell, flags }) {
  let level = 0; const why = []
  if (flags.includes('fever') || flags.includes('pain')) { level = 2; why.push('fever or pelvic pain with discharge can mean an infection that needs treatment') }
  if (['green', 'grey'].includes(colour) || texture === 'frothy' || smell !== 'none') { level = Math.max(level, 1); why.push('this colour, texture or smell is often linked to an infection') }
  if (colour === 'yellow') { level = Math.max(level, 1); why.push('yellow discharge can point to an infection') }
  if (texture === 'clumpy' && (flags.includes('itch') || flags.includes('burn'))) { level = Math.max(level, 1); why.push('thick, clumpy discharge with itching is often thrush (a yeast infection)') }
  if (['red', 'brown'].includes(colour)) { level = Math.max(level, 1); why.push('bloody or brown discharge is normal at the start or end of a period; between periods, or if you could be pregnant, have it checked') }
  return { level, why }
}
