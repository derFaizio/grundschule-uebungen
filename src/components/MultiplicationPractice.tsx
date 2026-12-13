import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGame } from '../game/useGame'
import { playAnswerFeedback } from './audioFeedback'

type TableChoice = number | 'mixed'
type Phase = 'choose' | 'practice' | 'complete'
type Question = { left: number; right: number; choices: number[] }

const ROUND_COUNT = 10
const TABLES = Array.from({ length: 10 }, (_, index) => index + 1)

function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index--) {
    const target = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
  }
  return copy
}

function buildQuestions(table: TableChoice): Question[] {
  const questions = TABLES.map((right) => ({
    left: table === 'mixed' ? 1 + Math.floor(Math.random() * 10) : table,
    right,
  }))

  return shuffle(questions).slice(0, ROUND_COUNT).map(({ left, right }) => {
    const answer = left * right
    const distractors = new Set<number>()
    const nearby = [answer - left, answer + left, answer - right, answer + right, left * Math.max(1, right - 1), left * Math.min(10, right + 1)]
    shuffle(nearby.filter((value) => value > 0 && value !== answer)).forEach((value) => distractors.add(value))
    while (distractors.size < 3) {
      const value = (1 + Math.floor(Math.random() * 10)) * (1 + Math.floor(Math.random() * 10))
      if (value !== answer) distractors.add(value)
    }
    return { left, right, choices: shuffle([answer, ...Array.from(distractors).slice(0, 3)]) }
  })
}

export function MultiplicationPractice() {
  const { awardStars } = useGame()
  const [table, setTable] = useState<TableChoice>('mixed')
  const [phase, setPhase] = useState<Phase>('choose')
  const [questions, setQuestions] = useState<Question[]>([])
  const [round, setRound] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const question = questions[round]
  const stars = useMemo(() => correctCount >= 9 ? 3 : correctCount >= 6 ? 2 : correctCount >= 3 ? 1 : 0, [correctCount])

  const start = () => {
    setQuestions(buildQuestions(table))
    setRound(0)
    setCorrectCount(0)
    setSelected(null)
    setPhase('practice')
    window.setTimeout(() => headingRef.current?.focus(), 0)
  }

  const chooseAnswer = (answer: number) => {
    if (selected !== null) return
    const correct = answer === question.left * question.right
    setSelected(answer)
    if (correct) setCorrectCount((count) => count + 1)
    playAnswerFeedback(correct ? 'correct' : 'incorrect')
    window.setTimeout(() => nextButtonRef.current?.focus(), 0)
  }

  const next = () => {
    if (round === ROUND_COUNT - 1) {
      setPhase('complete')
      awardStars('mathe/einmaleins', stars)
      window.setTimeout(() => headingRef.current?.focus(), 0)
      return
    }
    setRound((value) => value + 1)
    setSelected(null)
    window.setTimeout(() => headingRef.current?.focus(), 0)
  }

  const chooseAgain = () => {
    setPhase('choose')
    setQuestions([])
    setSelected(null)
  }

  return (
    <div className="times-page" style={{ '--subject': '#df6f38', '--subject-soft': '#fff0e6' } as React.CSSProperties}>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link to="/">Start</Link><span>›</span><Link to="/mathe">Mathe</Link><span>›</span><span>Einmaleins</span>
      </nav>

      {phase === 'choose' && (
        <section className="times-setup" aria-labelledby="times-title">
          <div className="times-setup-copy">
            <span className="section-kicker">Mathe · 10 Aufgaben</span>
            <h1 id="times-title">Trainiere dein Einmaleins</h1>
            <p>Wähle eine Reihe. Wir stellen dir 10 Aufgaben – du suchst jedes Mal die richtige Antwort.</p>
          </div>
          <div className="table-chooser">
            <div className="table-chooser-head"><h2>Welche Reihe möchtest du üben?</h2><span>1–10</span></div>
            <div className="table-options" role="radiogroup" aria-label="Einmaleins-Reihe">
              {TABLES.map((value) => (
                <button type="button" role="radio" aria-checked={table === value} className={table === value ? 'selected' : ''} onClick={() => setTable(value)} key={value}>
                  <strong>{value}er</strong><span>{value} × 1 bis {value} × 10</span>
                </button>
              ))}
              <button type="button" role="radio" aria-checked={table === 'mixed'} className={`mixed-option ${table === 'mixed' ? 'selected' : ''}`} onClick={() => setTable('mixed')}>
                <span aria-hidden="true">🎲</span><div><strong>Gemischt</strong><small>Ein bunter Mix aus allen Reihen</small></div>
              </button>
            </div>
            <button className="primary-button times-start" type="button" onClick={start}>Los geht’s <span>→</span></button>
            <p className="times-hint">Du kannst jede Aufgabe auch ohne Zeitdruck lösen.</p>
          </div>
          <div className="setup-tip"><span aria-hidden="true">💡</span><p><strong>Kleiner Tipp</strong>Tausche die Faktoren: 3 × 7 ist genauso viel wie 7 × 3.</p></div>
        </section>
      )}

      {phase === 'practice' && question && (
        <section className="times-game" aria-labelledby="question-title">
          <header className="times-game-head">
            <div><span className="section-kicker">{table === 'mixed' ? 'Gemischte Aufgaben' : `${table}er-Reihe`}</span><h1>Dein Einmaleins-Training</h1></div>
            <button className="text-button" type="button" onClick={chooseAgain}>Reihe wechseln</button>
          </header>
          <div className="times-progress-block">
            <div className="times-progress-copy"><strong>Aufgabe {round + 1} von {ROUND_COUNT}</strong><span>{correctCount} richtig</span></div>
            <div className="times-progress-track" aria-label={`${round + 1} von ${ROUND_COUNT} Aufgaben`}><span style={{ width: `${((round + 1) / ROUND_COUNT) * 100}%` }} /></div>
          </div>
          <div className="times-question-card">
            <div className="question-mascot" aria-hidden="true">🦉</div>
            <p>Wie heißt das Ergebnis?</p>
            <h2 id="question-title" ref={headingRef} tabIndex={-1}>{question.left} <span>×</span> {question.right} <span>=</span> ?</h2>
            <div className="answer-options">
              {question.choices.map((answer) => {
                const correct = answer === question.left * question.right
                const state = selected === null ? '' : correct ? 'correct' : answer === selected ? 'incorrect' : 'dimmed'
                return <button type="button" key={answer} className={state} onClick={() => chooseAnswer(answer)} disabled={selected !== null}>{answer}<span aria-hidden="true">{state === 'correct' ? '✓' : state === 'incorrect' ? '×' : ''}</span></button>
              })}
            </div>
            <div className={`times-feedback ${selected === null ? '' : selected === question.left * question.right ? 'success' : 'try-again'}`} role="status">
              {selected === null ? 'Wähle die richtige Zahl aus.' : selected === question.left * question.right ? <><strong>Super! Das stimmt.</strong> {question.left} × {question.right} = {question.left * question.right}</> : <><strong>Fast!</strong> Richtig ist {question.left * question.right}: {question.left} × {question.right} = {question.left * question.right}</>}
            </div>
            {selected !== null && <button ref={nextButtonRef} className="primary-button times-next" type="button" onClick={next}>{round === ROUND_COUNT - 1 ? 'Ergebnis ansehen' : 'Nächste Aufgabe'} <span>→</span></button>}
          </div>
        </section>
      )}

      {phase === 'complete' && (
        <section className="times-result" aria-labelledby="result-title">
          <div className="result-burst" aria-hidden="true">🏆</div>
          <span className="section-kicker">Training beendet</span>
          <h1 id="result-title" ref={headingRef} tabIndex={-1}>Stark gerechnet!</h1>
          <p className="result-score"><strong>{correctCount}</strong><span>von {ROUND_COUNT} richtig</span></p>
          <div className="completion-stars" aria-label={`${stars} von 3 Sternen`}>{[0, 1, 2].map((star) => <span className={star < stars ? 'earned' : ''} key={star}>★</span>)}</div>
          <p>{correctCount >= 9 ? 'Wow, du kannst dein Einmaleins schon richtig gut!' : correctCount >= 5 ? 'Gut gemacht! Mit jedem Training wird es leichter.' : 'Klasse, dass du geübt hast. Versuche es gleich noch einmal!'}</p>
          <div className="result-actions"><button className="primary-button" type="button" onClick={start}>Noch einmal <span>↻</span></button><button className="outline-button" type="button" onClick={chooseAgain}>Andere Reihe wählen</button></div>
          <Link className="text-button" to="/mathe">Zurück zu Mathe</Link>
        </section>
      )}
    </div>
  )
}
