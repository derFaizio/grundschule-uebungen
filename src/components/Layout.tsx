import { Link, NavLink, Outlet } from 'react-router-dom'
import { useGame } from '../game/useGame'
import './Layout.css'

export function Layout() {
  const { totalStars, state } = useGame()
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Grundschule Übungen Startseite"><span className="brand-icon">🌱</span><span>Grundschule Übungen</span></Link>
        <nav className="main-nav" aria-label="Hauptnavigation">
          <NavLink to="/">Start</NavLink>
          <NavLink to="/erfolge">Meine Erfolge</NavLink>
        </nav>
        <div className="stats" aria-label="Dein Lernfortschritt">
          <div className="stat-pill" title="Gesammelte Sterne"><span>⭐</span><strong>{totalStars}</strong></div>
          <div className="stat-pill streak" title="Tage in Folge"><span>🔥</span><strong>{state.streak.count}</strong></div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer><span>Jeden Tag ein kleines Stück weiter.</span><span aria-hidden="true">🌱</span></footer>
    </div>
  )
}
