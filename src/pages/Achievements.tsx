import { useState } from 'react'
import { Link } from 'react-router-dom'
import { badges } from '../game/badges'
import { useGame } from '../game/useGame'
import './Achievements.css'

export function Achievements() {
  const { state, totalStars, resetProgress } = useGame()
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="page-container narrow-page achievements-page">
      <nav className="breadcrumb" aria-label="Brotkrumen"><Link to="/">Start</Link><span>›</span><span>Meine Erfolge</span></nav>
      <section className="achievements-hero"><span className="trophy">🏆</span><div><span className="section-kicker">Deine Sammlung</span><h1>Meine Erfolge</h1><p>Schau, was du schon alles erreicht hast!</p></div></section>
      <div className="stats-grid"><div><span>⭐</span><strong>{totalStars}</strong><p>Gesammelte Sterne</p></div><div><span>🔥</span><strong>{state.streak.count}</strong><p>Tage in Folge</p></div><div><span>🏅</span><strong>{state.badges.length}/{badges.length}</strong><p>Abzeichen</p></div></div>
      <section className="badge-section"><h2>Deine Abzeichen</h2><div className="badge-grid">{badges.map((badge) => {
        const unlocked = state.badges.includes(badge.id)
        return <article className={`badge-card ${unlocked ? 'unlocked' : 'locked'}`} key={badge.id}><div className="badge-icon">{badge.icon}</div><h3>{badge.name}</h3><p>{badge.description}</p><span className="badge-status">{unlocked ? '✓ Freigeschaltet' : '🔒 Noch gesperrt'}</span></article>
      })}</div></section>
      <section className="reset-panel"><div><h2>Neu anfangen?</h2><p>Damit löschst du Sterne, Serie und Abzeichen auf diesem Gerät.</p></div>{confirming ? <div className="reset-actions"><button className="danger-button" onClick={() => { resetProgress(); setConfirming(false) }}>Ja, alles zurücksetzen</button><button className="text-button" onClick={() => setConfirming(false)}>Abbrechen</button></div> : <button className="outline-button" onClick={() => setConfirming(true)}>Fortschritt zurücksetzen</button>}</section>
    </div>
  )
}
