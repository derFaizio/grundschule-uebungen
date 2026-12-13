import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArithmeticComplexitySettings, ComplexityConfigurationButton } from './ArithmeticComplexitySettings'
import { arithmeticDefaults, buildArithmeticQuestions, type ArithmeticKind, type ArithmeticOptions, type ArithmeticQuestion, type Difficulty } from './arithmeticGame'
import './PrintableWorksheet.css'

type WorksheetSetting = {
  enabled: boolean
  count: number
  difficulty: Difficulty
  options: ArithmeticOptions
}

type WorksheetSettings = Record<ArithmeticKind, WorksheetSetting>
type WorksheetQuestions = Record<ArithmeticKind, ArithmeticQuestion[]>
type WorksheetSection = {
  kind: ArithmeticKind
  title: string
  icon: string
  questions: ArithmeticQuestion[]
  startNumber: number
}

const exercises: Array<{ kind: ArithmeticKind; title: string; icon: string; description: string }> = [
  { kind: 'einmaleins', title: 'Einmaleins', icon: '✖️', description: 'Malaufgaben mit gemischten Reihen' },
  { kind: 'plus-minus', title: 'Plus & Minus', icon: '➕', description: 'Addieren und subtrahieren' },
  { kind: 'geteilt', title: 'Geteilt', icon: '➗', description: 'Teilen mit Rest' },
]

const difficulties: Array<{ value: Difficulty; label: string }> = [
  { value: 'easy', label: 'Leicht' },
  { value: 'medium', label: 'Mittel' },
  { value: 'hard', label: 'Schwer' },
]

const initialSettings: WorksheetSettings = {
  einmaleins: { enabled: true, count: 10, difficulty: 'medium', options: {} },
  'plus-minus': { enabled: true, count: 8, difficulty: 'medium', options: {} },
  geteilt: { enabled: true, count: 6, difficulty: 'medium', options: {} },
}

function effectiveOptions(kind: ArithmeticKind, setting: WorksheetSetting): ArithmeticOptions {
  return { ...arithmeticDefaults(kind, setting.difficulty), ...setting.options }
}

function questionForPrint(kind: ArithmeticKind, question: ArithmeticQuestion) {
  if (kind === 'geteilt') return <>{question.left} : {question.right} = <span className="answer-line" />{question.remainder !== 0 && <> Rest <span className="answer-line short" /></>}</>
  const operator = kind === 'einmaleins' ? '.' : question.operator
  return <>{question.left} {operator} {question.right} = <span className="answer-line" /></>
}

function questionsFor(kind: ArithmeticKind, setting: WorksheetSetting) {
  return buildArithmeticQuestions(kind, setting.difficulty, 'mixed', setting.count, effectiveOptions(kind, setting))
}

const SESSION_KEY = 'mathe-druckbogen-settings'

function loadSettings(): WorksheetSettings {
  try {
    const stored = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as Partial<WorksheetSettings> | null
    if (!stored) return initialSettings
    return Object.fromEntries(exercises.map(({ kind }) => {
      const saved = stored[kind]
      const fallback = initialSettings[kind]
      if (!saved || !difficulties.some((item) => item.value === saved.difficulty)) return [kind, fallback]
      return [kind, {
        ...fallback,
        difficulty: saved.difficulty,
        enabled: typeof saved.enabled === 'boolean' ? saved.enabled : fallback.enabled,
        count: Math.min(30, Math.max(1, Math.floor(Number(saved.count)) || fallback.count)),
        options: saved.options ?? {},
      }]
    })) as WorksheetSettings
  } catch {
    return initialSettings
  }
}

function questionsFromSettings(settings: WorksheetSettings): WorksheetQuestions {
  return {
    einmaleins: questionsFor('einmaleins', settings.einmaleins),
    'plus-minus': questionsFor('plus-minus', settings['plus-minus']),
    geteilt: questionsFor('geteilt', settings.geteilt),
  }
}

export function PrintableWorksheet() {
  const [settings, setSettings] = useState<WorksheetSettings>(loadSettings)
  const [questions, setQuestions] = useState<WorksheetQuestions>(() => questionsFromSettings(settings))
  const [openConfigurations, setOpenConfigurations] = useState<Partial<Record<ArithmeticKind, boolean>>>({})
  const totalQuestions = exercises.reduce((total, exercise) => total + (settings[exercise.kind].enabled ? settings[exercise.kind].count : 0), 0)

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(settings))
    } catch {
      // Worksheet remains usable when session storage is unavailable.
    }
  }, [settings])

  const sections = useMemo<WorksheetSection[]>(() => {
    let startNumber = 1
    return exercises.flatMap((exercise) => {
      const setting = settings[exercise.kind]
      if (!setting.enabled) return []
      const section = {
        ...exercise,
        questions: questions[exercise.kind],
        startNumber,
      }
      startNumber += setting.count
      return [section]
    })
  }, [questions, settings])

  const updateSetting = (kind: ArithmeticKind, update: Partial<WorksheetSetting>) => {
    const nextSetting = { ...settings[kind], ...update }
    setSettings((current) => ({ ...current, [kind]: nextSetting }))
    if (update.count !== undefined || update.difficulty !== undefined || update.options !== undefined) {
      setQuestions((current) => ({ ...current, [kind]: questionsFor(kind, nextSetting) }))
    }
  }

  const updateOptions = (kind: ArithmeticKind, update: ArithmeticOptions) => {
    updateSetting(kind, { options: { ...settings[kind].options, ...update } })
  }

  const shuffleAll = () => {
    setQuestions(Object.fromEntries(exercises.map((exercise) => [exercise.kind, questionsFor(exercise.kind, settings[exercise.kind])])) as WorksheetQuestions)
  }

  return (
    <div className="worksheet-page" style={{ '--subject': '#df6f38', '--subject-soft': '#fff0e6' } as React.CSSProperties}>
      <nav className="breadcrumb worksheet-no-print" aria-label="Brotkrumen">
        <Link to="/">Start</Link><span>›</span><Link to="/mathe">Mathe</Link><span>›</span><span>Druckbogen</span>
      </nav>

      <header className="worksheet-hero worksheet-no-print">
        <div>
          <span className="section-kicker">Mathe · Für Papier & Stift</span>
          <h1>Deinen Druckbogen erstellen</h1>
          <p>Wähle Übungen, Anzahl und Schwierigkeit. Danach kannst du deinen persönlichen Bogen ausdrucken.</p>
        </div>
        <span className="worksheet-hero-icon" aria-hidden="true">📝</span>
      </header>

      <div className="worksheet-layout">
        <section className="worksheet-controls worksheet-no-print" aria-labelledby="worksheet-options-title">
          <div className="worksheet-controls-head">
            <div><span className="section-kicker">Dein Mix</span><h2 id="worksheet-options-title">Was soll geübt werden?</h2></div>
            <strong>{totalQuestions} Aufgaben</strong>
          </div>

          <div className="worksheet-exercise-list">
            {exercises.map((exercise) => {
              const setting = settings[exercise.kind]
              return (
                <fieldset className={`worksheet-exercise ${setting.enabled ? 'enabled' : ''}`} key={exercise.kind}>
                  <legend className="worksheet-exercise-heading">
                    <label>
                      <input type="checkbox" checked={setting.enabled} onChange={(event) => updateSetting(exercise.kind, { enabled: event.target.checked })} />
                      <span className="worksheet-check" aria-hidden="true">✓</span>
                      <span className="worksheet-exercise-icon" aria-hidden="true">{exercise.icon}</span>
                      <span><strong>{exercise.title}</strong><small>{exercise.description}</small></span>
                    </label>
                  </legend>

                  <div className="worksheet-exercise-options" aria-hidden={!setting.enabled}>
                    <label className="worksheet-count">
                      <span>Anzahl</span>
                      <span className="worksheet-stepper">
                        <button type="button" aria-label={`${exercise.title}: eine Aufgabe weniger`} disabled={!setting.enabled || setting.count <= 1} onClick={() => updateSetting(exercise.kind, { count: setting.count - 1 })}>−</button>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]+"
                          maxLength={2}
                          value={setting.count}
                          disabled={!setting.enabled}
                          aria-label={`${exercise.title}: Anzahl der Aufgaben`}
                          onChange={(event) => {
                            if (!/^\d*$/.test(event.target.value) || event.target.value === '') return
                            updateSetting(exercise.kind, { count: Math.min(30, Math.max(1, Number(event.target.value))) })
                          }}
                        />
                        <button type="button" aria-label={`${exercise.title}: eine Aufgabe mehr`} disabled={!setting.enabled || setting.count >= 30} onClick={() => updateSetting(exercise.kind, { count: setting.count + 1 })}>+</button>
                      </span>
                      <small>1–30</small>
                    </label>

                    <div className="worksheet-difficulty">
                      <span>Schwierigkeit</span>
                      <div className="worksheet-difficulty-control">
                        <div role="radiogroup" aria-label={`${exercise.title}: Schwierigkeit`}>
                          {difficulties.map((difficulty) => (
                            <button
                              type="button"
                              role="radio"
                              aria-checked={setting.difficulty === difficulty.value}
                              className={setting.difficulty === difficulty.value ? 'selected' : ''}
                              disabled={!setting.enabled}
                              onClick={() => updateSetting(exercise.kind, { difficulty: difficulty.value })}
                              key={difficulty.value}
                            >
                              {difficulty.label}
                            </button>
                          ))}
                        </div>
                        <ComplexityConfigurationButton
                          open={Boolean(openConfigurations[exercise.kind])}
                          disabled={!setting.enabled}
                          label={exercise.title}
                          controls={`${exercise.kind}-advanced`}
                          onClick={() => setOpenConfigurations((current) => ({ ...current, [exercise.kind]: !current[exercise.kind] }))}
                        />
                      </div>
                    </div>
                  </div>

                  <ArithmeticComplexitySettings
                    id={`${exercise.kind}-advanced`}
                    kind={exercise.kind}
                    difficulty={setting.difficulty}
                    options={setting.options}
                    open={Boolean(openConfigurations[exercise.kind])}
                    disabled={!setting.enabled}
                    onChange={(options) => updateOptions(exercise.kind, options)}
                  />
                </fieldset>
              )
            })}
          </div>

          {totalQuestions === 0 && <p className="worksheet-validation" role="alert">Wähle mindestens eine Übung aus.</p>}

          <div className="worksheet-actions">
            <button className="outline-button" type="button" disabled={totalQuestions === 0} onClick={shuffleAll}>Neu mischen <span aria-hidden="true">↻</span></button>
            <button className="primary-button" type="button" disabled={totalQuestions === 0} onClick={() => window.print()}>Druckbogen drucken <span aria-hidden="true">🖨</span></button>
          </div>
        </section>

        <section className="worksheet-preview-wrap" aria-labelledby="worksheet-preview-title">
          <div className="worksheet-preview-heading worksheet-no-print">
            <div><span className="section-kicker">Live-Vorschau</span><h2 id="worksheet-preview-title">So sieht dein Bogen aus</h2></div>
            <span>A4 · {sections.length} {sections.length === 1 ? 'Übungsart' : 'Übungsarten'}</span>
          </div>

          {totalQuestions > 0 ? (
            <article className="worksheet-paper" aria-live="polite">
              <header className="worksheet-paper-header">
                <div className="worksheet-paper-title"><span>🔢</span><div><strong>Mathe üben</strong><small>Dein persönlicher Druckbogen</small></div></div>
                <div className="worksheet-student-fields"><span>Name: ____________________</span><span>Datum: ______________</span></div>
              </header>

              <div className="worksheet-sections">
                {sections.map((section) => (
                  <section className="worksheet-print-section" key={section.kind}>
                    <h3><span aria-hidden="true">{section.icon}</span>{section.title}</h3>
                    <ol start={section.startNumber}>
                      {section.questions.map((question, index) => <li key={`${section.kind}-${index}`}><span>{questionForPrint(section.kind, question)}</span></li>)}
                    </ol>
                  </section>
                ))}
              </div>

              <footer className="worksheet-paper-footer">
                <div className="worksheet-result-fields">
                  <span>Total: <i /> / {totalQuestions}</span>
                  <span>Note: <i /></span>
                </div>
                <div className="worksheet-grade-scale" aria-label="Hinweise zur Notenberechnung">
                  <strong>Notenberechnung</strong>
                  <span>Note 1: 100%–93%</span>
                  <span>Note 2: 92%–80%</span>
                  <span>Note 3: 65%–79%</span>
                  <span>Note 4: 45%–64%</span>
                  <span>Note 5: 22%–44%</span>
                  <span>Note 6: 0%–21%</span>
                </div>
              </footer>
            </article>
          ) : (
            <div className="worksheet-empty"><span aria-hidden="true">📄</span><h3>Dein Bogen wartet</h3><p>Aktiviere links mindestens eine Übung, um die Vorschau zu sehen.</p></div>
          )}
        </section>
      </div>
    </div>
  )
}
