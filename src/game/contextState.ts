import { createContext } from 'react'
import type { SubjectId } from '../data/subjects'
import type { GameState } from './storage'

export type GameContextValue = {
  state: GameState
  totalStars: number
  awardStars: (exerciseKey: string, stars: number) => void
  visitSubject: (subject: SubjectId) => void
  resetProgress: () => void
}

export const GameContext = createContext<GameContextValue | null>(null)
