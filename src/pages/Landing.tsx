import { subjects } from '../data/subjects'
import { SubjectCard } from '../components/SubjectCard'
import { useGame } from '../game/useGame'
import './Landing.css'

export function Landing() {
  const { totalStars, state } = useGame()
  return (
    <div className="landing page-container">
      <section className="hero">
        <div className="hero-copy"><div className="eyebrow">Lernen. Spielen. Stolz sein.</div><h1>Dein nächstes <span>Abenteuer</span><br />wartet auf dich!</h1><p>Entdecke neue Themen, sammle Sterne und werde jeden Tag ein bisschen besser.</p><button className="primary-button" type="button" onClick={() => document.getElementById('faecher')?.scrollIntoView({ behavior: 'smooth' })}>Los geht's! <span>→</span></button></div>
        <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one">✦</div><div className="orbit orbit-two">★</div><div className="mascot">🦉</div><div className="speech-bubble">Bist du bereit?</div><div className="hero-shadow" /></div>
      </section>

      <section id="faecher" className="subjects-section">
        <div className="section-heading"><div><span className="section-kicker">Wähle ein Fach</span><h2>Was möchtest du lernen?</h2></div><p>Jede Übung bringt dich deinen Zielen näher.</p></div>
        <div className="subject-grid">{subjects.map((subject) => <SubjectCard key={subject.id} subject={subject} />)}</div>
      </section>

      <section className="motivation-card"><div className="motivation-icon">🏆</div><div><h2>{totalStars > 0 ? 'Du machst tolle Fortschritte!' : 'Dein Lernweg beginnt hier!'}</h2><p>{totalStars > 0 ? `Du hast schon ${totalStars} Sterne gesammelt. Weiter so!` : 'Wähle ein Fach und entdecke deine ersten Übungen.'}</p></div><div className="motivation-stats"><strong>{state.streak.count}</strong><span>Tage Serie</span></div></section>
    </div>
  )
}
