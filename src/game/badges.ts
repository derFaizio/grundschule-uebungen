import type { GameState } from './storage'

export type Badge = { id: string; name: string; icon: string; description: string; unlocked: (state: GameState) => boolean }

export const badges: Badge[] = [
  { id: 'erster-besuch', name: 'An Bord!', icon: '🚀', description: 'Besuche Grundschule Übungen zum ersten Mal.', unlocked: () => true },
  { id: 'entdecker', name: 'Entdecker:in', icon: '🧭', description: 'Öffne alle drei Fächer.', unlocked: (state) => state.visitedSubjects.length >= 3 },
  { id: 'drei-tage', name: 'Dranbleiber:in', icon: '🔥', description: 'Baue eine Serie von 3 Tagen auf.', unlocked: (state) => state.streak.count >= 3 },
  { id: 'zehn-sterne', name: 'Sternsammler:in', icon: '🌟', description: 'Sammle insgesamt 10 Sterne.', unlocked: (state) => Object.values(state.stars).reduce((sum, n) => sum + n, 0) >= 10 },
  { id: 'erste-aufgabe', name: 'Erster Schritt', icon: '👣', description: 'Beende deine erste Übung mit Sternen.', unlocked: (state) => Object.keys(state.stars).length >= 1 },
]

export const resolveUnlockedBadges = (state: GameState) => badges.filter((badge) => badge.unlocked(state)).map((badge) => badge.id)
