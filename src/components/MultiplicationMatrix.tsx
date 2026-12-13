import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useGame } from '../game/useGame'
import { playAnswerFeedback } from './audioFeedback'
import { selectCards, starsForScore } from './matrixGame'
import './MultiplicationMatrix.css'

type CardResult = 'solved' | 'missed'
type Phase = 'answering' | 'correct' | 'missed' | 'complete'

const CARD_COUNT = 5
const MAX_ATTEMPTS = 3

function keyFor(row: number, column: number) {
  return `${row}-${column}`
}

export function MultiplicationMatrix() {
  const { awardStars } = useGame()
  const [cards, setCards] = useState(() => selectCards(CARD_COUNT))
  const [round, setRound] = useState(0)
  const [answer, setAnswer] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [phase, setPhase] = useState<Phase>('answering')
  const [results, setResults] = useState<Record<string, CardResult>>({})
  const [feedback, setFeedback] = useState('')
  const [selecting, setSelecting] = useState(true)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const selectionTimer = useRef<number | undefined>(undefined)
  const current = cards[round]
  const solvedCount = Object.values(results).filter((result) => result === 'solved').length
  const stars = starsForScore(solvedCount)

  const focusAnswer = () => window.setTimeout(() => inputRef.current?.focus(), 0)
  const finishSelection = () => {
    window.clearTimeout(selectionTimer.current)
    selectionTimer.current = window.setTimeout(() => {
      setSelecting(false)
      focusAnswer()
    }, 900)
  }

  useEffect(() => {
    finishSelection()
    return () => window.clearTimeout(selectionTimer.current)
  }, [])

  useEffect(() => {
    if (phase === 'correct' || phase === 'missed') nextButtonRef.current?.focus()
    if (!selecting && phase === 'answering') focusAnswer()
  }, [phase, selecting, round])

  const checkAnswer = (event: FormEvent) => {
    event.preventDefault()
    if (phase !== 'answering' || selecting) return

    const numericAnswer = Number(answer)
    if (answer.trim() !== '' && Number.isInteger(numericAnswer) && numericAnswer === current.product) {
      playAnswerFeedback('correct')
      setResults((previous) => ({ ...previous, [current.key]: 'solved' }))
      setPhase('correct')
      setFeedback('Richtig! Die Karte wird umgedreht.')
      return
    }

    playAnswerFeedback('incorrect')
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)
    if (nextAttempts >= MAX_ATTEMPTS) {
      setResults((previous) => ({ ...previous, [current.key]: 'missed' }))
      setPhase('missed')
      setFeedback(`Die richtige Antwort ist ${current.product}. Die nächste Karte wartet schon.`)
    } else {
      const remaining = MAX_ATTEMPTS - nextAttempts
      setFeedback(`Fast! Versuch es noch einmal. ${remaining} ${remaining === 1 ? 'Versuch bleibt' : 'Versuche bleiben'}.`)
      setAnswer('')
      focusAnswer()
    }
  }

  const nextRound = () => {
    if (round === cards.length - 1) {
      setPhase('complete')
      awardStars('mathe/mal-matrix', stars)
      return
    }
    setSelecting(true)
    setRound((value) => value + 1)
    setAnswer('')
    setAttempts(0)
    setPhase('answering')
    setFeedback('')
    finishSelection()
  }

  const restart = () => {
    setSelecting(true)
    setCards(selectCards(CARD_COUNT))
    setRound(0)
    setAnswer('')
    setAttempts(0)
    setPhase('answering')
    setResults({})
    setFeedback('')
    finishSelection()
  }

  return (
    <div className={`matrix-page ${selecting ? 'is-selecting' : ''}`} aria-busy={selecting} style={{ '--subject': '#df6f38', '--subject-soft': '#fff0e6' } as React.CSSProperties}>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link to="/">Start</Link><span>›</span><Link to="/mathe">Mathe</Link><span>›</span><span>Mal-Matrix</span>
      </nav>

      <header className="matrix-hero">
        <div>
          <span className="section-kicker">Mathe · 1 bis 10</span>
          <h1>Mal-Matrix</h1>
          <p>Finde 5 Aufgaben in der Tabelle. Schwierige Karten tauchen häufiger auf.</p>
        </div>
        <div className="matrix-progress" aria-label={`Runde ${Math.min(round + 1, CARD_COUNT)} von ${CARD_COUNT}`}>
          <div>{cards.map((_, index) => <span key={index} className={index < round || phase === 'complete' ? 'done' : index === round ? 'current' : ''} />)}</div>
          <p>{phase === 'complete' ? 'Alle 5 Karten gespielt' : `Runde ${round + 1} von ${CARD_COUNT}`}</p>
        </div>
      </header>

      {phase === 'complete' ? (
        <section className="matrix-complete" aria-labelledby="completion-title">
          <div className="completion-icon" aria-hidden="true">🏆</div>
          <span className="section-kicker">Geschafft!</span>
          <h2 id="completion-title">Du hast alle 5 Karten gespielt.</h2>
          <div className="completion-score"><strong>{solvedCount}</strong><span>von {CARD_COUNT} richtig</span></div>
          <div className="completion-stars" aria-label={`${stars} von 3 Sternen`}>{[0, 1, 2].map((star) => <span key={star} className={star < stars ? 'earned' : ''}>★</span>)}</div>
          <p>{solvedCount === CARD_COUNT ? 'Perfekt! Deine Matrix ist komplett aufgedeckt.' : 'Jeder Versuch macht dich fitter. Beim nächsten Mal schaffst du noch mehr.'}</p>
          <button className="primary-button" type="button" onClick={restart}>Noch einmal spielen <span>↻</span></button>
          <Link className="text-button" to="/mathe">Zurück zu Mathe</Link>
        </section>
      ) : (
        <div className="matrix-layout">
          <section className="matrix-board" aria-labelledby="matrix-title">
            <div className="matrix-board-head"><h2 id="matrix-title">Deine Multiplikationstabelle</h2></div>
            <div className="multiplication-grid" aria-label="10 mal 10 Multiplikationstabelle">
              <span className="matrix-corner" aria-hidden="true">×</span>
              {Array.from({ length: 10 }, (_, column) => <span className="matrix-axis" key={`column-${column}`}>{column + 1}</span>)}
              {Array.from({ length: 10 }, (_, rowIndex) => {
                const row = rowIndex + 1
                return [<span className="matrix-axis" key={`row-${row}`}>{row}</span>, ...Array.from({ length: 10 }, (_, columnIndex) => {
                  const column = columnIndex + 1
                  const key = keyFor(row, column)
                  const result = results[key]
                  const selected = current.row === row && current.column === column
                  const className = ['matrix-cell', result, selected ? 'selected' : ''].filter(Boolean).join(' ')
                  return <span className={className} key={key} aria-label={`${row} mal ${column}${result === 'solved' ? `, gelöst: ${row * column}` : result === 'missed' ? `, aufgedeckt: ${row * column}` : selected ? ', aktuelle Karte' : ''}`}>{result ? row * column : selected ? '?' : '✦'}</span>
                })]
              })}
            </div>
            <p className="matrix-legend"><span><i className="legend-hidden" />Verdeckt</span><span><i className="legend-active" />Aktuell</span><span><i className="legend-solved" />Richtig</span><span><i className="legend-missed" />Aufgedeckt</span></p>
          </section>

          <section className={`matrix-challenge ${phase}`} aria-labelledby="challenge-title">
            <span className="section-kicker">Aktuelle Karte</span>
            <div className={`multiplication-card ${phase !== 'answering' ? 'flipped' : ''}`}>
              <div className="card-face" role="status"><strong>{selecting ? '? × ?' : `${current.row} × ${current.column}`}</strong><span>{selecting ? 'Eine Karte wird gesucht…' : phase === 'answering' ? '= ?' : `= ${current.product}`}</span></div>
            </div>

            <div className="answer-area">
              <h2 id="challenge-title">{phase === 'correct' ? 'Super gerechnet!' : phase === 'missed' ? 'Gut versucht!' : 'Welche Zahl gehört auf die Karte?'}</h2>
              {phase === 'answering' ? (
                <form onSubmit={checkAnswer}>
                  <div className="matrix-answer-row">
                    <input ref={inputRef} autoFocus disabled={selecting} type="text" inputMode="numeric" pattern="[0-9]*" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Antwort" aria-label="Deine Antwort" aria-describedby="matrix-feedback" />
                    <button type="submit" disabled={selecting}>Prüfen</button>
                  </div>
                </form>
              ) : <p className="revealed-equation">{current.row} × {current.column} = <strong>{current.product}</strong></p>}

              <div className="attempts" aria-label={`${MAX_ATTEMPTS - attempts} von ${MAX_ATTEMPTS} Versuchen übrig`}>
                <span>Versuche</span>
                {Array.from({ length: MAX_ATTEMPTS }, (_, index) => {
                  const lost = index >= MAX_ATTEMPTS - attempts
                  return <span key={index} className={lost ? 'heart lost' : 'heart'} aria-hidden="true">{lost ? '💔' : '🧡'}</span>
                })}
              </div>
              <p id="matrix-feedback" className={`matrix-feedback ${phase === 'correct' ? 'success' : phase === 'missed' || attempts > 0 ? 'revealed' : ''}`} role="status">{feedback || '\u00A0'}</p>

              {phase !== 'answering' && <button ref={nextButtonRef} className="primary-button matrix-next" type="button" onClick={nextRound}>{round === cards.length - 1 ? 'Ergebnis ansehen' : 'Nächste Karte'} <span>→</span></button>}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
