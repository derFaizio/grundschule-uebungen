export type Difficulty = 'easy' | 'medium' | 'hard'
export type ArithmeticKind = 'einmaleins' | 'plus-minus' | 'geteilt'
export type TableChoice = number | 'mixed'
export type DivisionChoice = { answer: number; remainder: number }

export type ArithmeticQuestion = {
  left: number
  right: number
  operator: '×' | '+' | '−' | '÷'
  answer: number
  remainder?: number
  choices?: number[]
  divisionChoices?: DivisionChoice[]
}

const ROUND_COUNT = 10

function randomInteger(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function shuffle<T>(values: T[]) {
  const copy = [...values]
  for (let index = copy.length - 1; index > 0; index--) {
    const target = randomInteger(0, index)
    ;[copy[index], copy[target]] = [copy[target], copy[index]]
  }
  return copy
}

function answerChoices(answer: number, max = 1000) {
  const offsets = shuffle([-100, -50, -20, -10, -5, -2, -1, 1, 2, 5, 10, 20, 50, 100])
  const wrongAnswers = new Set<number>()
  for (const offset of offsets) {
    const candidate = answer + offset
    if (candidate >= 0 && candidate <= max && candidate !== answer) wrongAnswers.add(candidate)
    if (wrongAnswers.size === 3) break
  }
  while (wrongAnswers.size < 3) {
    const candidate = randomInteger(0, max)
    if (candidate !== answer) wrongAnswers.add(candidate)
  }
  return shuffle([answer, ...wrongAnswers])
}

function multiplicationQuestions(difficulty: Difficulty, table: TableChoice): ArithmeticQuestion[] {
  const maxFactor = difficulty === 'easy' ? 5 : 10
  const minFactor = difficulty === 'hard' ? 4 : 1
  return shuffle(Array.from({ length: ROUND_COUNT }, (_, index) => {
    const left = table === 'mixed' ? randomInteger(minFactor, maxFactor) : table
    const right = 1 + (index % maxFactor)
    const answer = left * right
    return { left, right, operator: '×' as const, answer, choices: answerChoices(answer, 100) }
  }))
}

function plusMinusQuestions(difficulty: Difficulty): ArithmeticQuestion[] {
  const ranges = {
    easy: { min: 2, max: 30, secondMax: 15 },
    medium: { min: 12, max: 250, secondMax: 120 },
    hard: { min: 80, max: 999, secondMax: 480 },
  }[difficulty]

  return Array.from({ length: ROUND_COUNT }, (_, index) => {
    const operator = (index + randomInteger(0, 1)) % 2 === 0 ? '+' : '−'
    let left = randomInteger(ranges.min, ranges.max)
    let right = randomInteger(ranges.min, Math.min(ranges.secondMax, ranges.max))
    if (operator === '+' && left + right > 1000) right = 1000 - left
    if (operator === '−' && left < right) [left, right] = [right, left]
    const answer = operator === '+' ? left + right : left - right
    return { left, right, operator, answer, choices: answerChoices(answer) }
  })
}

function divisionChoices(answer: number, remainder: number, divisor: number): DivisionChoice[] {
  const choices = new Map<string, DivisionChoice>([[`${answer}-${remainder}`, { answer, remainder }]])
  const candidates: DivisionChoice[] = [
    { answer: answer + 1, remainder },
    { answer: Math.max(0, answer - 1), remainder },
    { answer, remainder: (remainder + 1) % divisor },
    { answer, remainder: (remainder + divisor - 1) % divisor },
    { answer: answer + 1, remainder: (remainder + 1) % divisor },
  ]
  for (const candidate of candidates) {
    choices.set(`${candidate.answer}-${candidate.remainder}`, candidate)
    if (choices.size === 4) break
  }
  return shuffle([...choices.values()])
}

function divisionQuestions(difficulty: Difficulty): ArithmeticQuestion[] {
  const config = {
    easy: { dividendMin: 8, dividendMax: 50, divisorMin: 2, divisorMax: 5 },
    medium: { dividendMin: 25, dividendMax: 250, divisorMin: 3, divisorMax: 9 },
    hard: { dividendMin: 120, dividendMax: 1000, divisorMin: 4, divisorMax: 12 },
  }[difficulty]

  return Array.from({ length: ROUND_COUNT }, (_, index) => {
    const right = randomInteger(config.divisorMin, config.divisorMax)
    let left = randomInteger(config.dividendMin, config.dividendMax)
    let remainder = left % right
    if (index % 3 !== 0 && remainder === 0) {
      remainder = randomInteger(1, right - 1)
      left = Math.floor(left / right) * right + remainder
      if (left > config.dividendMax) left -= right
    }
    const answer = Math.floor(left / right)
    remainder = left % right
    return { left, right, operator: '÷', answer, remainder, divisionChoices: divisionChoices(answer, remainder, right) }
  })
}

export function buildArithmeticQuestions(kind: ArithmeticKind, difficulty: Difficulty, table: TableChoice = 'mixed') {
  if (kind === 'einmaleins') return multiplicationQuestions(difficulty, table)
  if (kind === 'plus-minus') return plusMinusQuestions(difficulty)
  return divisionQuestions(difficulty)
}

export const starsForScore = (score: number) => score >= 9 ? 3 : score >= 6 ? 2 : score >= 3 ? 1 : 0
