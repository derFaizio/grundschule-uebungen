export type MultiplicationCard = {
  row: number
  column: number
  product: number
  key: string
}

const easyFactors = new Set([1, 2, 3, 5, 10])
const factorDifficulty = (factor: number) => easyFactors.has(factor) ? 1 : 4
const cardWeight = (row: number, column: number) => (factorDifficulty(row) * factorDifficulty(column)) ** 2

export function selectCards(count = 5, random = Math.random): MultiplicationCard[] {
  const candidates = Array.from({ length: 100 }, (_, index) => {
    const row = Math.floor(index / 10) + 1
    const column = (index % 10) + 1
    return { row, column, product: row * column, key: `${row}-${column}` }
  })
  const selected: MultiplicationCard[] = []

  while (selected.length < Math.min(count, candidates.length)) {
    const weights = candidates.map((card) => cardWeight(card.row, card.column))
    let ticket = random() * weights.reduce((sum, weight) => sum + weight, 0)
    let chosenIndex = weights.findIndex((weight) => (ticket -= weight) < 0)
    if (chosenIndex < 0) chosenIndex = candidates.length - 1
    selected.push(candidates.splice(chosenIndex, 1)[0])
  }

  return selected
}

export function starsForScore(score: number) {
  if (score === 5) return 3
  if (score >= 4) return 2
  if (score >= 2) return 1
  return 0
}
