import type { ArithmeticOptions } from './arithmeticGame'

export type MultiplicationCard = {
  row: number
  column: number
  product: number
  key: string
}

const easyFactors = new Set([1, 2, 3, 5, 10])
const factorDifficulty = (factor: number) => easyFactors.has(factor) ? 1 : 4
const cardWeight = (row: number, column: number) => (factorDifficulty(row) * factorDifficulty(column)) ** 2

export function selectCards(count = 10, random = Math.random, options: ArithmeticOptions = {}): MultiplicationCard[] {
  const factorMax = Math.min(10, Math.max(1, options.factorMax ?? 10))
  const factorMin = Math.min(factorMax, Math.max(1, options.factorMin ?? 1))
  const candidates = Array.from({ length: factorMax - factorMin + 1 }, (_, rowIndex) => factorMin + rowIndex)
    .flatMap((row) => Array.from({ length: factorMax - factorMin + 1 }, (_, columnIndex) => {
      const column = factorMin + columnIndex
      return { row, column, product: row * column, key: `${row}-${column}` }
    }))
  const selected: MultiplicationCard[] = []
  let available = [...candidates]

  while (selected.length < count) {
    if (available.length === 0) available = [...candidates]
    const weights = available.map((card) => cardWeight(card.row, card.column))
    let ticket = random() * weights.reduce((sum, weight) => sum + weight, 0)
    let chosenIndex = weights.findIndex((weight) => (ticket -= weight) < 0)
    if (chosenIndex < 0) chosenIndex = available.length - 1
    selected.push(available.splice(chosenIndex, 1)[0])
  }

  return selected
}

export function starsForScore(score: number) {
  if (score >= 9) return 3
  if (score >= 6) return 2
  if (score >= 3) return 1
  return 0
}
