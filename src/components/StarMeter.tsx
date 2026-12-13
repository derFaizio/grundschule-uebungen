import './StarMeter.css'

export function StarMeter({ value }: { value: number }) {
  return (
    <div className="star-meter" aria-label={`${value} von 3 Sternen`}>
      {[1, 2, 3].map((star) => <span className={star <= value ? 'earned' : ''} key={star}>★</span>)}
    </div>
  )
}
