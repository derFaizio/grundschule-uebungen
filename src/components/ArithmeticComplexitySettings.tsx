import { arithmeticDefaults, type ArithmeticKind, type ArithmeticOptions, type CarryMode, type Difficulty, type RemainderMode } from './arithmeticGame'
import './ArithmeticComplexitySettings.css'

function NumericRange({ label, min, max, limit, disabled, onMin, onMax }: {
  label: string
  min: number
  max: number
  limit: number
  disabled: boolean
  onMin: (value: number) => void
  onMax: (value: number) => void
}) {
  const update = (value: string, callback: (next: number) => void) => {
    if (!/^\d*$/.test(value) || value === '') return
    callback(Number(value))
  }
  return (
    <div className="worksheet-range">
      <span>{label}</span>
      <label><small>Von</small><input type="text" inputMode="numeric" pattern="[0-9]+" maxLength={4} value={min} disabled={disabled} onChange={(event) => update(event.target.value, (value) => onMin(Math.max(0, Math.min(value, max))))} /></label>
      <i>–</i>
      <label><small>Bis</small><input type="text" inputMode="numeric" pattern="[0-9]+" maxLength={4} value={max} disabled={disabled} onChange={(event) => update(event.target.value, (value) => onMax(Math.min(limit, Math.max(min, value))))} /></label>
    </div>
  )
}

export function ComplexityConfigurationButton({ open, disabled, label, controls, onClick }: {
  open: boolean
  disabled?: boolean
  label: string
  controls: string
  onClick: () => void
}) {
  return (
    <button
      className={`worksheet-config-button ${open ? 'selected' : ''}`}
      type="button"
      aria-label={`${label}: zusätzliche Schwierigkeit konfigurieren`}
      aria-expanded={open}
      aria-controls={controls}
      disabled={disabled}
      onClick={onClick}
    >
      ⚙
    </button>
  )
}

export function ArithmeticComplexitySettings({ kind, difficulty, options, open, disabled, id, onChange }: {
  kind: ArithmeticKind
  difficulty: Difficulty
  options: ArithmeticOptions
  open: boolean
  disabled?: boolean
  id: string
  onChange: (update: ArithmeticOptions) => void
}) {
  const advanced = { ...arithmeticDefaults(kind, difficulty), ...options }
  const update = (next: ArithmeticOptions) => onChange({ ...options, ...next })

  return (
    <div id={id} className="worksheet-advanced" hidden={!open} aria-hidden={disabled}>
      <strong>Zusätzliche Schwierigkeit</strong>
      {kind === 'einmaleins' && (
        <NumericRange
          label="Faktorenbereich"
          min={advanced.factorMin ?? 1}
          max={advanced.factorMax ?? 10}
          limit={12}
          disabled={Boolean(disabled)}
          onMin={(factorMin) => update({ factorMin: Math.max(1, factorMin) })}
          onMax={(factorMax) => update({ factorMax })}
        />
      )}
      {kind === 'plus-minus' && <>
        <NumericRange
          label="Zahlenraum"
          min={advanced.numberMin ?? 1}
          max={advanced.numberMax ?? 250}
          limit={1000}
          disabled={Boolean(disabled)}
          onMin={(numberMin) => update({ numberMin })}
          onMax={(numberMax) => update({ numberMax })}
        />
        <label className="worksheet-select">
          <span>Übertrag</span>
          <select value={advanced.carry ?? 'mixed'} disabled={disabled} onChange={(event) => update({ carry: event.target.value as CarryMode })}>
            <option value="mixed">Gemischt</option>
            <option value="with">Nur mit Übertrag</option>
            <option value="without">Ohne Übertrag</option>
          </select>
        </label>
      </>}
      {kind === 'geteilt' && <>
        <NumericRange
          label="Dividend"
          min={advanced.dividendMin ?? 1}
          max={advanced.dividendMax ?? 250}
          limit={1000}
          disabled={Boolean(disabled)}
          onMin={(dividendMin) => update({ dividendMin: Math.max(2, dividendMin) })}
          onMax={(dividendMax) => {
            const safeMax = Math.max(2, dividendMax)
            update({ dividendMax: safeMax, divisorMin: Math.min(advanced.divisorMin ?? 2, safeMax), divisorMax: Math.min(advanced.divisorMax ?? 9, safeMax) })
          }}
        />
        <NumericRange
          label="Divisor"
          min={advanced.divisorMin ?? 2}
          max={advanced.divisorMax ?? 9}
          limit={Math.min(12, advanced.dividendMax ?? 250)}
          disabled={Boolean(disabled)}
          onMin={(divisorMin) => update({ divisorMin: Math.max(2, divisorMin) })}
          onMax={(divisorMax) => update({ divisorMax })}
        />
        <label className="worksheet-select">
          <span>Rest</span>
          <select value={advanced.remainder ?? 'mixed'} disabled={disabled} onChange={(event) => update({ remainder: event.target.value as RemainderMode })}>
            <option value="mixed">Gemischt</option>
            <option value="with">Nur mit Rest</option>
            <option value="without">Ohne Rest</option>
          </select>
        </label>
      </>}
    </div>
  )
}
