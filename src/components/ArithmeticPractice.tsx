import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useGame } from '../game/useGame'
import { ArithmeticComplexitySettings, ComplexityConfigurationButton } from './ArithmeticComplexitySettings'
import { playAnswerFeedback } from './audioFeedback'
import { buildArithmeticQuestions, starsForScore, type ArithmeticKind, type ArithmeticOptions, type Difficulty, type TableChoice } from './arithmeticGame'
import './ArithmeticPractice.css'

type Phase = 'choose' | 'practice' | 'complete'

type ExerciseCopy = {
  title: string
  kicker: string
  description: string
  mascot: string
  prompt: string
  tip: string
  success: string
}

const ROUND_COUNT = 10
const tables = Array.from({ length: 10 }, (_, index) => index + 1)
const difficulties: Array<{ id: Difficulty; title: string; description: string; icon: string }> = [
  { id: 'easy', title: 'Leicht', description: 'Kleine Zahlen mit Auswahlantworten', icon: '🌱' },
  { id: 'medium', title: 'Mittel', description: 'Ein guter Mix mit Auswahlantworten', icon: '🚀' },
  { id: 'hard', title: 'Schwer', description: 'Große Zahlen – Antwort selbst eintippen', icon: '🏔️' },
]

const PRACTICE_SESSION_KEY = 'mathe-druckbogen-settings'
const defaultCounts: Record<ArithmeticKind, number> = { einmaleins: 10, 'plus-minus': 8, geteilt: 6 }

type PracticeConfiguration = { difficulty: Difficulty; options: ArithmeticOptions }
type StoredPracticeSetting = PracticeConfiguration & { enabled?: boolean; count?: number }

function loadPracticeConfiguration(kind: ArithmeticKind): PracticeConfiguration {
  try {
    const stored = JSON.parse(sessionStorage.getItem(PRACTICE_SESSION_KEY) ?? '{}') as Record<string, StoredPracticeSetting>
    const saved = stored[kind]
    if (saved && difficulties.some((item) => item.id === saved.difficulty)) return { difficulty: saved.difficulty, options: saved.options ?? {} }
  } catch {
    // Fall back to the central medium preset when session storage is unavailable.
  }
  return { difficulty: 'medium', options: {} }
}

function storePracticeConfiguration(kind: ArithmeticKind, configuration: PracticeConfiguration) {
  try {
    const stored = JSON.parse(sessionStorage.getItem(PRACTICE_SESSION_KEY) ?? '{}') as Record<string, StoredPracticeSetting>
    const previous = stored[kind]
    stored[kind] = {
      enabled: previous?.enabled ?? true,
      count: previous?.count ?? defaultCounts[kind],
      ...configuration,
    }
    sessionStorage.setItem(PRACTICE_SESSION_KEY, JSON.stringify(stored))
  } catch {
    // Exercise progress remains usable when session storage is unavailable.
  }
}

const copyByKind: Record<ArithmeticKind, ExerciseCopy> = {
  einmaleins: {
    title: 'Einmaleins',
    kicker: 'Mathe · Malaufgaben',
    description: 'Wähle eine Reihe und dein Level. Danach warten zehn Malaufgaben auf dich.',
    mascot: '🦉',
    prompt: 'Wie heißt das Ergebnis?',
    tip: 'Du darfst die Faktoren tauschen: 3 × 7 ist genauso viel wie 7 × 3.',
    success: 'Du kannst dein Einmaleins immer sicherer!',
  },
  'plus-minus': {
    title: 'Plus & Minus',
    kicker: 'Mathe · bis 1000',
    description: 'Trainiere Addition und Subtraktion mit zehn abwechslungsreichen Aufgaben.',
    mascot: '🧮',
    prompt: 'Wie heißt das Ergebnis?',
    tip: 'Rechne zuerst in Schritten: Zehner trennen und dann die Einer addieren oder abziehen.',
    success: 'Du bist sicherer im Addieren und Subtrahieren geworden!',
  },
  geteilt: {
    title: 'Geteilt',
    kicker: 'Mathe · mit Rest',
    description: 'Teile Zahlen fair auf und finde sowohl das Ergebnis als auch den Rest.',
    mascot: '🍊',
    prompt: 'Wie oft passt die Zahl hinein? Was bleibt übrig?',
    tip: 'Prüfe dich selbst: Der Rest muss immer kleiner als der Divisor sein.',
    success: 'Du hast gelernt, Ergebnis und Rest auseinanderzuhalten!',
  },
}

function equationFor(kind: ArithmeticKind, operator: string, left: number, right: number, answer: number, remainder?: number) {
  if (kind === 'geteilt') return `${left} ÷ ${right} = ${answer} Rest ${remainder}`
  return `${left} ${operator} ${right} = ${answer}`
}

export function ArithmeticPractice({ kind }: { kind: ArithmeticKind }) {
  const { awardStars } = useGame()
  const copy = copyByKind[kind]
  const [configuration, setConfiguration] = useState<PracticeConfiguration>(() => loadPracticeConfiguration(kind))
  const { difficulty, options } = configuration
  const [configurationOpen, setConfigurationOpen] = useState(false)
  const [table, setTable] = useState<TableChoice>('mixed')
  const [phase, setPhase] = useState<Phase>('choose')
  const [questions, setQuestions] = useState(() => buildArithmeticQuestions(kind, configuration.difficulty, 'mixed', 10, configuration.options))
  const [round, setRound] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [answerCorrect, setAnswerCorrect] = useState(false)
  const [entry, setEntry] = useState('')
  const [remainderEntry, setRemainderEntry] = useState('')
  const [correctCount, setCorrectCount] = useState(0)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)
  const question = questions[round]
  const isMultiplication = kind === 'einmaleins'
  const isDivision = kind === 'geteilt'
  const inputMode = difficulty === 'hard'
  const answered = selected !== null
  const stars = starsForScore(correctCount)
  const difficultyLabel = difficulties.find((item) => item.id === difficulty)?.title ?? 'Mittel'
  const correctToken = isDivision ? `${question?.answer}-${question?.remainder}` : String(question?.answer)

  useEffect(() => {
    storePracticeConfiguration(kind, configuration)
  }, [configuration, kind])

  const start = () => {
    setQuestions(buildArithmeticQuestions(kind, difficulty, table, 10, options))
    setRound(0)
    setSelected(null)
    setAnswerCorrect(false)
    setEntry('')
    setRemainderEntry('')
    setCorrectCount(0)
    setPhase('practice')
    window.setTimeout(() => inputMode ? firstInputRef.current?.focus() : headingRef.current?.focus(), 0)
  }

  const lockAnswer = (token: string, correct: boolean) => {
    setSelected(token)
    setAnswerCorrect(correct)
    if (correct) setCorrectCount((count) => count + 1)
    playAnswerFeedback(correct ? 'correct' : 'incorrect')
    window.setTimeout(() => nextButtonRef.current?.focus(), 0)
  }

  const chooseAnswer = (token: string) => {
    if (answered) return
    lockAnswer(token, token === correctToken)
  }

  const submitInput = (event: FormEvent) => {
    event.preventDefault()
    if (answered || entry.trim() === '' || (isDivision && remainderEntry.trim() === '')) return
    const token = isDivision ? `${entry}-${remainderEntry}` : entry
    const correct = isDivision
      ? Number(entry) === question.answer && Number(remainderEntry) === question.remainder
      : Number(entry) === question.answer
    lockAnswer(token, correct)
  }

  const next = () => {
    if (round === ROUND_COUNT - 1) {
      setPhase('complete')
      awardStars(`mathe/${kind}`, stars)
      window.setTimeout(() => headingRef.current?.focus(), 0)
      return
    }
    setRound((value) => value + 1)
    setSelected(null)
    setAnswerCorrect(false)
    setEntry('')
    setRemainderEntry('')
    window.setTimeout(() => inputMode ? firstInputRef.current?.focus() : headingRef.current?.focus(), 0)
  }

  const chooseAgain = () => {
    setPhase('choose')
    setSelected(null)
    setAnswerCorrect(false)
    setEntry('')
    setRemainderEntry('')
  }

  return (
    <div className="arithmetic-page" style={{ '--subject': '#df6f38', '--subject-soft': '#fff0e6' } as React.CSSProperties}>
      <nav className="breadcrumb" aria-label="Brotkrumen">
        <Link to="/">Start</Link><span>›</span><Link to="/mathe">Mathe</Link><span>›</span><span>{copy.title}</span>
      </nav>

      {phase === 'choose' && (
        <section className={`arithmetic-setup ${isMultiplication ? 'with-table-choice' : ''}`} aria-labelledby="arithmetic-title">
          <div className="arithmetic-intro">
            <span className="section-kicker">{copy.kicker}</span>
            <h1 id="arithmetic-title">{copy.title} üben</h1>
            <p>{copy.description}</p>
            <div className="arithmetic-mascot" aria-hidden="true">{copy.mascot}</div>
          </div>
          <div className="difficulty-picker">
            <div className="difficulty-picker-head">
              <div><span>Wähle dein Training</span><h2>Wie schwer soll es sein?</h2></div>
              <div className="difficulty-picker-actions">
                <strong>10 Aufgaben</strong>
                <ComplexityConfigurationButton
                  open={configurationOpen}
                  label={copy.title}
                  controls={`${kind}-practice-complexity`}
                  onClick={() => setConfigurationOpen((open) => !open)}
                />
              </div>
            </div>
            <div className="difficulty-options" role="radiogroup" aria-label="Schwierigkeitsgrad">
              {difficulties.map((item) => (
                <button type="button" role="radio" aria-checked={difficulty === item.id} className={difficulty === item.id ? 'selected' : ''} onClick={() => setConfiguration((current) => ({ ...current, difficulty: item.id }))} key={item.id}>
                  <span className="difficulty-icon" aria-hidden="true">{item.icon}</span>
                  <span><strong>{item.title}</strong><small>{item.description}</small></span>
                  <i aria-hidden="true">✓</i>
                </button>
              ))}
            </div>
            <ArithmeticComplexitySettings
              id={`${kind}-practice-complexity`}
              kind={kind}
              difficulty={difficulty}
              options={options}
              open={configurationOpen}
              onChange={(nextOptions) => setConfiguration((current) => ({ ...current, options: nextOptions }))}
            />
            {isMultiplication && (
              <div className="arithmetic-table-choice">
                <h3>Welche Reihe?</h3>
                <div role="radiogroup" aria-label="Einmaleins-Reihe">
                  {tables.map((value) => <button type="button" role="radio" aria-checked={table === value} className={table === value ? 'selected' : ''} onClick={() => setTable(value)} key={value}>{value}er</button>)}
                  <button type="button" role="radio" aria-checked={table === 'mixed'} className={`mixed-table ${table === 'mixed' ? 'selected' : ''}`} onClick={() => setTable('mixed')}>Gemischt</button>
                </div>
              </div>
            )}
            <button className="primary-button arithmetic-start" type="button" onClick={start}>Training starten <span>→</span></button>
            <p className="arithmetic-hint">Nimm dir Zeit. Es gibt keinen Countdown.</p>
          </div>
          <div className="arithmetic-tip"><span aria-hidden="true">💡</span><p><strong>Kleiner Tipp</strong>{copy.tip}</p></div>
        </section>
      )}

      {phase === 'practice' && question && (
        <section className="arithmetic-game" aria-labelledby="arithmetic-question">
          <header className="arithmetic-game-head">
            <div><span className="section-kicker">{copy.title} · {difficultyLabel}{isMultiplication && table !== 'mixed' ? ` · ${table}er-Reihe` : isMultiplication ? ' · Gemischt' : ''}</span><h1>Dein Rechen-Training</h1></div>
            <button className="text-button" type="button" onClick={chooseAgain}>Level wechseln</button>
          </header>
          <div className="arithmetic-progress">
            <div><strong>Aufgabe {round + 1} von {ROUND_COUNT}</strong><span>{correctCount} richtig</span></div>
            <div className="arithmetic-progress-track" aria-label={`${round + 1} von ${ROUND_COUNT} Aufgaben`}><span style={{ width: `${((round + 1) / ROUND_COUNT) * 100}%` }} /></div>
          </div>
          <div className={`arithmetic-question-card ${isDivision ? 'division' : ''}`}>
            <div className="arithmetic-question-mascot" aria-hidden="true">{copy.mascot}</div>
            <p>{inputMode ? 'Tipp deine Antwort selbst ein.' : copy.prompt}</p>
            <h2 id="arithmetic-question" ref={headingRef} tabIndex={-1}>{question.left} <span>{question.operator}</span> {question.right} <span>=</span> ?</h2>

            {inputMode ? (
              <form className={`typed-answer-form ${isDivision ? 'with-remainder' : ''}`} onSubmit={submitInput}>
                <label><span>{isDivision ? 'Ergebnis' : 'Deine Antwort'}</span><input ref={firstInputRef} autoFocus type="text" inputMode="numeric" pattern="[0-9]+" value={entry} onChange={(event) => { if (/^[0-9]*$/.test(event.target.value)) setEntry(event.target.value) }} disabled={answered} aria-label={isDivision ? 'Ganzzahliges Ergebnis' : 'Deine Antwort'} placeholder="?" /></label>
                {isDivision && <><strong>Rest</strong><label><span>Rest</span><input type="text" inputMode="numeric" pattern="[0-9]+" value={remainderEntry} onChange={(event) => { if (/^[0-9]*$/.test(event.target.value)) setRemainderEntry(event.target.value) }} disabled={answered} aria-label="Rest" placeholder="?" /></label></>}
                <button className="primary-button" type="submit" disabled={answered || entry === '' || (isDivision && remainderEntry === '')}>Prüfen <span>✓</span></button>
              </form>
            ) : isDivision ? (
              <div className="answer-options division-options">
                {question.divisionChoices?.map((choice) => {
                  const token = `${choice.answer}-${choice.remainder}`
                  const state = !answered ? '' : token === correctToken ? 'correct' : token === selected ? 'incorrect' : 'dimmed'
                  return <button type="button" key={token} className={state} onClick={() => chooseAnswer(token)} disabled={answered}><b>{choice.answer}</b><small>Rest {choice.remainder}</small><span aria-hidden="true">{state === 'correct' ? '✓' : state === 'incorrect' ? '×' : ''}</span></button>
                })}
              </div>
            ) : (
              <div className="answer-options">
                {question.choices?.map((answer) => {
                  const token = String(answer)
                  const state = !answered ? '' : token === correctToken ? 'correct' : token === selected ? 'incorrect' : 'dimmed'
                  return <button type="button" key={answer} className={state} onClick={() => chooseAnswer(token)} disabled={answered}>{answer}<span aria-hidden="true">{state === 'correct' ? '✓' : state === 'incorrect' ? '×' : ''}</span></button>
                })}
              </div>
            )}

            <div className={`arithmetic-feedback ${!answered ? '' : answerCorrect ? 'success' : 'try-again'}`} role="status">
              {!answered ? (isDivision ? `Der Rest muss kleiner als ${question.right} sein.` : 'Wähle die richtige Zahl aus oder tippe sie ein.') : answerCorrect ? <><strong>Super! Das stimmt.</strong>{equationFor(kind, question.operator, question.left, question.right, question.answer, question.remainder)}</> : <><strong>Gut versucht!</strong>Richtig ist: {equationFor(kind, question.operator, question.left, question.right, question.answer, question.remainder)}</>}
            </div>
            {answered && <button ref={nextButtonRef} className="primary-button arithmetic-next" type="button" onClick={next}>{round === ROUND_COUNT - 1 ? 'Ergebnis ansehen' : 'Nächste Aufgabe'} <span>→</span></button>}
          </div>
        </section>
      )}

      {phase === 'complete' && (
        <section className="arithmetic-result" aria-labelledby="arithmetic-result-title">
          <div className="result-burst" aria-hidden="true">🎉</div>
          <span className="section-kicker">Training beendet</span>
          <h1 id="arithmetic-result-title" ref={headingRef} tabIndex={-1}>Toll gerechnet!</h1>
          <p className="result-score"><strong>{correctCount}</strong><span>von {ROUND_COUNT} richtig</span></p>
          <div className="completion-stars" aria-label={`${stars} von 3 Sternen`}>{[0, 1, 2].map((star) => <span className={star < stars ? 'earned' : ''} key={star}>★</span>)}</div>
          <p>{correctCount >= 9 ? copy.success : correctCount >= 5 ? 'Schon sehr gut! Das nächste Training macht dich noch sicherer.' : 'Klasse, dass du durchgehalten hast. Übung macht dich stark!'}</p>
          <div className="result-actions"><button className="primary-button" type="button" onClick={start}>Noch einmal <span>↻</span></button><button className="outline-button" type="button" onClick={chooseAgain}>Anderes Level</button></div>
          <Link className="text-button" to="/mathe">Zurück zu Mathe</Link>
        </section>
      )}
    </div>
  )
}
