import { Link, useParams } from 'react-router-dom'
import { ArithmeticPractice } from '../components/ArithmeticPractice'
import { MultiplicationMatrix } from '../components/MultiplicationMatrix'
import { MultiplicationPractice } from '../components/MultiplicationPractice'
import { PrintableWorksheet } from '../components/PrintableWorksheet'
import { subjectById } from '../data/subjects'
import { NotFound } from './NotFound'
import './ExercisePage.css'

export function ExercisePage() {
  const { subjectId = '', exerciseId = '' } = useParams()
  const subject = subjectById(subjectId)
  const exercise = subject?.exercises.find((item) => item.id === exerciseId)
  if (!subject || !exercise) return <NotFound />
  if (subject.id === 'mathe' && exercise.id === 'einmaleins') return <div className="page-container narrow-page"><MultiplicationPractice /></div>
  if (subject.id === 'mathe' && exercise.id === 'mal-matrix') return <div className="page-container narrow-page"><MultiplicationMatrix /></div>
  if (subject.id === 'mathe' && (exercise.id === 'plus-minus' || exercise.id === 'geteilt')) return <div className="page-container narrow-page"><ArithmeticPractice kind={exercise.id} /></div>
  if (subject.id === 'mathe' && exercise.id === 'druckbogen') return <div className="page-container narrow-page"><PrintableWorksheet /></div>

  return (
    <div className="page-container narrow-page">
      <nav className="breadcrumb" aria-label="Brotkrumen"><Link to="/">Start</Link><span>›</span><Link to={`/${subject.id}`}>{subject.name}</Link><span>›</span><span>{exercise.title}</span></nav>
      <section className="coming-soon-card" style={{ '--subject': subject.color, '--subject-soft': subject.softColor } as React.CSSProperties}>
        <div className="construction-icon">{exercise.icon}<span>🚧</span></div>
        <span className="section-kicker">{subject.name}</span><h1>{exercise.title}</h1><p className="coming-title">Kommt bald!</p><p>Wir bauen hier gerade eine spannende Übung für dich. Schau bald wieder vorbei!</p>
        <Link className="primary-button" to={`/${subject.id}`}>Andere Übungen ansehen <span>→</span></Link>
      </section>
    </div>
  )
}
