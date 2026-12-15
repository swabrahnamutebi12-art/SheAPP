import Logo from './Logo.jsx'

export default function Splash() {
  return (
    <div className="splash">
      <div className="splash-in">
        <Logo big />
        <p className="splash-tag">Your health, your rhythm</p>
        <div className="dots"><i /><i /><i /></div>
      </div>
    </div>
  )
}