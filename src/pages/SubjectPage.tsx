import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ExerciseCard } from '../components/ExerciseCard'
import { subjectById } from '../data/subjects'
import { useGame } from '../game/useGame'
import { NotFound } from './NotFound'
import './SubjectPage.css'

export function SubjectPage() {
  const { subjectId = '' } = useParams()
  const subject = subjectById(subjectId)
  const { visitSubject } = useGame()

  useEffect(() => { if (subject) visitSubject(subject.id) }, [subject, visitSubject])
  if (!subject) return <NotFound />

  return (
    <div className="page-container narrow-page" style={{ '--subject': subject.color, '--subject-soft': subject.softColor } as React.CSSProperties}>
      <nav className="breadcrumb" aria-label="Brotkrumen"><Link to="/">Start</Link><span>›</span><span>{subject.name}</span></nav>
      <section className="subject-intro"><div className="big-subject-icon">{subject.icon}</div><div><span className="section-kicker">Wähle eine Übung</span><h1>{subject.name}</h1><p>{subject.tagline}</p></div></section>
      <div className="exercise-grid">{subject.exercises.map((exercise) => <ExerciseCard key={exercise.id} subject={subject} exercise={exercise} />)}</div>
      <div className="coming-note">🎮 Neue Übungen sind unterwegs. Wähle schon mal aus, was du erkunden möchtest!</div>
    </div>
  )
}
