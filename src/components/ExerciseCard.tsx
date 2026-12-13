import { Link } from 'react-router-dom'
import type { Exercise, Subject } from '../data/subjects'
import { useGame } from '../game/useGame'
import { StarMeter } from './StarMeter'
import './ExerciseCard.css'

export function ExerciseCard({ subject, exercise }: { subject: Subject; exercise: Exercise }) {
  const { state } = useGame()
  const stars = state.stars[`${subject.id}/${exercise.id}`] ?? 0
  return (
    <Link className="exercise-card" to={`/${subject.id}/${exercise.id}`}>
      <div className="exercise-icon" style={{ background: subject.softColor }}>{exercise.icon}</div>
      <div className="exercise-copy"><h3>{exercise.title}</h3><p>{exercise.description}</p><StarMeter value={stars} /></div>
      <span className="exercise-arrow" aria-hidden="true">→</span>
    </Link>
  )
}
