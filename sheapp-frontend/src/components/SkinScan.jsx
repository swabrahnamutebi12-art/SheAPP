import { useState } from 'react'
export default function SkinScan() {
  const [src, setSrc] = useState(null)
  const onFile = e => {
    const f = e.target.files[0]; if (!f) return
    const r = new FileReader(); r.onload = () => setSrc(r.result); r.readAsDataURL(f)
  }
  return (
    <section>
      <div className="card">
        <h2>Photo of a rash or skin problem</h2>
        <p className="mute">Take or pick a photo. In this version it stays on your phone.</p>
        <input type="file" accept="image/*" capture="environment" onChange={onFile} aria-label="Take or choose a photo" />
        {src && <><img className="prev" src={src} alt="Your photo" /><div className="ok">Photo ready. Show it to a clinician and note when it started and whether it itches or hurts.</div></>}
      </div>
      <div className="card">
        <h3>See a clinician soon if the skin problem</h3>
        <p>spreads fast, is very painful, blisters, oozes pus, comes with fever or trouble breathing, swelling of the face or lips, or follows a new medicine.</p>
      </div>
<div className="disc">Photo analysis is coming soon. For now, you can take a photo of a skin problem to show to a clinician or pharmacist. This screen cannot identify skin conditions.</div>    </section>
  )
}
