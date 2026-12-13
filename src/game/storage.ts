export const STORAGE_KEY = 'grundschule-uebungen:v1'
const LEGACY_STORAGE_KEY = 'lern-abenteuer:v1'

export type GameState = {
  version: 1
  stars: Record<string, number>
  badges: string[]
  visitedSubjects: string[]
  streak: { count: number; lastActiveDate: string | null }
}

export const initialGameState: GameState = {
  version: 1,
  stars: {},
  badges: [],
  visitedSubjects: [],
  streak: { count: 0, lastActiveDate: null },
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function isGameState(value: unknown): value is GameState {
  if (!value || typeof value !== 'object') return false
  const state = value as Partial<GameState>
  return state.version === 1 && !!state.stars && typeof state.stars === 'object' &&
    Array.isArray(state.badges) && Array.isArray(state.visitedSubjects) &&
    !!state.streak && typeof state.streak === 'object' && typeof state.streak.count === 'number'
}

export function loadGameState(): GameState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY)
    if (!stored) return initialGameState
    const parsed: unknown = JSON.parse(stored)
    if (!isGameState(parsed)) return initialGameState
    if (!localStorage.getItem(STORAGE_KEY)) saveGameState(parsed)
    return parsed
  } catch {
    return initialGameState
  }
}

export function saveGameState(state: GameState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* private mode may block storage */ }
}

export function clearGameState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch { /* storage may be unavailable */ }
}
