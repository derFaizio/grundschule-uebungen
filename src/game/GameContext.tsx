import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { resolveUnlockedBadges } from './badges'
import { GameContext, type GameContextValue } from './contextState'
import { clearGameState, initialGameState, loadGameState, localDateKey, saveGameState, type GameState } from './storage'

function updateStreak(state: GameState): GameState {
  const today = localDateKey()
  const last = state.streak.lastActiveDate
  if (last === today) return state

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const count = last === localDateKey(yesterday) ? state.streak.count + 1 : 1
  const updated = { ...state, streak: { count, lastActiveDate: today } }
  return { ...updated, badges: resolveUnlockedBadges(updated) }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => updateStreak(loadGameState()))

  useEffect(() => saveGameState(state), [state])

  const value = useMemo<GameContextValue>(() => ({
    state,
    totalStars: Object.values(state.stars).reduce((sum, stars) => sum + stars, 0),
    awardStars(exerciseKey, stars) {
      setState((current) => {
        const safeStars = Math.max(0, Math.min(3, stars))
        const next = {
          ...updateStreak(current),
          stars: { ...current.stars, [exerciseKey]: Math.max(current.stars[exerciseKey] ?? 0, safeStars) },
        }
        return { ...next, badges: resolveUnlockedBadges(next) }
      })
    },
    visitSubject(subject) {
      setState((current) => {
        if (current.visitedSubjects.includes(subject)) return updateStreak(current)
        const next = updateStreak({ ...current, visitedSubjects: [...current.visitedSubjects, subject] })
        return { ...next, badges: resolveUnlockedBadges(next) }
      })
    },
    resetProgress() {
      clearGameState()
      setState(updateStreak({ ...initialGameState }))
    },
  }), [state])

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

