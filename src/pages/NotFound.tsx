import { Link } from 'react-router-dom'
import './NotFound.css'

export function NotFound() {
  return <div className="page-container not-found"><span>🧭</span><h1>Hier gibt es nichts zu entdecken.</h1><p>Diese Seite ist wohl auf Wanderschaft gegangen.</p><Link className="primary-button" to="/">Zur Startseite</Link></div>
}
