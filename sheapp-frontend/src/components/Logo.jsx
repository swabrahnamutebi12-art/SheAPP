import Icon from './Icon.jsx'

export default function Logo({ big }) {
  return (
    <div className={'logo' + (big ? ' big' : '')}>
      <Icon name="flower" size={big ? 52 : 30} />
      <span>She<b>APP</b></span>
    </div>
  )
}