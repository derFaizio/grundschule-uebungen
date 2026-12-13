import difficultyConfiguration from '../config/arithmeticDifficulty.json'

export type Difficulty = 'easy' | 'medium' | 'hard'
export type ArithmeticKind = 'einmaleins' | 'plus-minus' | 'geteilt'
export type TableChoice = number | 'mixed'
export type DivisionChoice = { answer: number; remainder: number }
export type CarryMode = 'mixed' | 'with' | 'without'
export type RemainderMode = 'mixed' | 'with' | 'without'
export type ArithmeticOptions = {
  factorMin?: number
  factorMax?: number
  numberMin?: number
  numberMax?: number
  carry?: CarryMode
  dividendMin?: number
  dividendMax?: number
  divisorMin?: number
  divisorMax?: number
  remainder?: RemainderMode
}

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
const complexityPresets = difficultyConfiguration as Record<ArithmeticKind, Record<Difficulty, ArithmeticOptions>>

export function arithmeticDefaults(kind: ArithmeticKind, difficulty: Difficulty): ArithmeticOptions {
  return complexityPresets[kind][difficulty]
}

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

function multiplicationQuestions(difficulty: Difficulty, table: TableChoice, count: number, options: ArithmeticOptions): ArithmeticQuestion[] {
  const defaults = arithmeticDefaults('einmaleins', difficulty)
  const maxFactor = options.factorMax ?? defaults.factorMax ?? 10
  const minFactor = Math.min(options.factorMin ?? defaults.factorMin ?? 1, maxFactor)
  return shuffle(Array.from({ length: count }, () => {
    const left = table === 'mixed' ? randomInteger(minFactor, maxFactor) : table
    const right = randomInteger(minFactor, maxFactor)
    const answer = left * right
    return { left, right, operator: '×' as const, answer, choices: answerChoices(answer, 100) }
  }))
}

function usesCarry(operator: '+' | '−', left: number, right: number) {
  let carry = 0
  while (left > 0 || right > 0) {
    const leftDigit = left % 10
    const rightDigit = right % 10
    if (operator === '+') {
      if (leftDigit + rightDigit + carry >= 10) return true
      carry = 0
    } else {
      if (leftDigit - carry < rightDigit) return true
      carry = 0
    }
    left = Math.floor(left / 10)
    right = Math.floor(right / 10)
  }
  return operator === '+' && carry === 1
}

function plusMinusQuestion(difficulty: Difficulty, index: number, options: ArithmeticOptions): ArithmeticQuestion {
  const defaults = arithmeticDefaults('plus-minus', difficulty)
  const max = options.numberMax ?? defaults.numberMax ?? 250
  const min = Math.min(options.numberMin ?? defaults.numberMin ?? 1, max)
  const carry = options.carry ?? 'mixed'
  const preferredOperator = (index + randomInteger(0, 1)) % 2 === 0 ? '+' : '−'

  for (let attempt = 0; attempt < 500; attempt += 1) {
    const operator = attempt < 2 ? preferredOperator : randomInteger(0, 1) === 0 ? '+' : '−'
    let left = randomInteger(min, max)
    let right = randomInteger(min, max)
    if (operator === '−' && left < right) [left, right] = [right, left]
    const hasCarry = usesCarry(operator, left, right)
    if (carry === 'mixed' || (carry === 'with') === hasCarry) {
      const answer = operator === '+' ? left + right : left - right
      return { left, right, operator, answer, choices: answerChoices(answer) }
    }
  }

  const left = min
  const right = min
  const answer = left + right
  return { left, right, operator: '+' as const, answer, choices: answerChoices(answer) }
}

function plusMinusQuestions(difficulty: Difficulty, count: number, options: ArithmeticOptions): ArithmeticQuestion[] {
  return Array.from({ length: count }, (_, index) => plusMinusQuestion(difficulty, index, options))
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

function divisionQuestions(difficulty: Difficulty, count: number, options: ArithmeticOptions): ArithmeticQuestion[] {
  const defaults = arithmeticDefaults('geteilt', difficulty)
  const config = {
    dividendMin: options.dividendMin ?? defaults.dividendMin ?? 1,
    dividendMax: options.dividendMax ?? defaults.dividendMax ?? 250,
    divisorMin: options.divisorMin ?? defaults.divisorMin ?? 2,
    divisorMax: options.divisorMax ?? defaults.divisorMax ?? 9,
  }
  const remainderMode = options.remainder ?? 'mixed'

  return Array.from({ length: count }, (_, index) => {
    const right = randomInteger(config.divisorMin, Math.min(config.divisorMax, config.dividendMax))
    let left = randomInteger(config.dividendMin, config.dividendMax)
    const shouldHaveRemainder = remainderMode === 'with' || (remainderMode === 'mixed' && index % 3 !== 0)
    if (!shouldHaveRemainder) {
      left = Math.max(config.dividendMin, Math.floor(left / right) * right)
      if (left < config.dividendMin) left = Math.ceil(config.dividendMin / right) * right
      left = Math.min(left, Math.floor(config.dividendMax / right) * right)
    } else if (left % right === 0) {
      const next = left + 1
      left = next <= config.dividendMax ? next : Math.max(config.dividendMin, left - 1)
    }
    const answer = Math.floor(left / right)
    const remainder = left % right
    return { left, right, operator: '÷', answer, remainder, divisionChoices: divisionChoices(answer, remainder, right) }
  })
}

export function buildArithmeticQuestions(kind: ArithmeticKind, difficulty: Difficulty, table: TableChoice = 'mixed', count = ROUND_COUNT, options: ArithmeticOptions = {}) {
  const questionCount = Math.max(0, Math.floor(count))
  if (kind === 'einmaleins') return multiplicationQuestions(difficulty, table, questionCount, options)
  if (kind === 'plus-minus') return plusMinusQuestions(difficulty, questionCount, options)
  return divisionQuestions(difficulty, questionCount, options)
}

export const starsForScore = (score: number) => score >= 9 ? 3 : score >= 6 ? 2 : score >= 3 ? 1 : 0
