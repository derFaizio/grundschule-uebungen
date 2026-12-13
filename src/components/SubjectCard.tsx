import { Link } from 'react-router-dom'
import type { Subject } from '../data/subjects'
import { useGame } from '../game/useGame'
import './SubjectCard.css'

export function SubjectCard({ subject, featured = false }: { subject: Subject; featured?: boolean }) {
  const { state } = useGame()
  const earned = subject.exercises.reduce((sum, exercise) => sum + (state.stars[`${subject.id}/${exercise.id}`] ?? 0), 0)
  const max = subject.exercises.length * 3
  return (
    <Link to={`/${subject.id}`} className={`subject-card ${featured ? 'featured' : ''}`} style={{ '--subject': subject.color, '--subject-soft': subject.softColor } as React.CSSProperties}>
      <div className="subject-visual"><span>{subject.icon}</span><span className="floating-shape">✦</span></div>
      <div className="subject-copy"><h3>{subject.name}</h3><p>{subject.tagline}</p></div>
      <div className="progress-row"><span>{earned} von {max} Sternen</span><span className="mini-stars">⭐</span></div>
      <div className="progress-track"><span style={{ width: `${(earned / max) * 100}%` }} /></div>
      <div className="card-action">Lernabenteuer starten <span>→</span></div>
    </Link>
  )
}
