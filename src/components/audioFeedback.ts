type FeedbackKind = 'correct' | 'incorrect'

let audioContext: AudioContext | null = null

function getAudioContext() {
  if (!audioContext) audioContext = new AudioContext()
  return audioContext
}

export function playAnswerFeedback(kind: FeedbackKind) {
  try {
    const context = getAudioContext()
    void context.resume()

    const notes = kind === 'correct'
      ? [{ frequency: 523.25, start: 0, duration: 0.12 }, { frequency: 659.25, start: 0.12, duration: 0.12 }, { frequency: 783.99, start: 0.24, duration: 0.18 }]
      : [{ frequency: 220, start: 0, duration: 0.14 }, { frequency: 164.81, start: 0.15, duration: 0.2 }]

    notes.forEach(({ frequency, start, duration }) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const beginsAt = context.currentTime + start
      const endsAt = beginsAt + duration

      oscillator.type = kind === 'correct' ? 'sine' : 'triangle'
      oscillator.frequency.setValueAtTime(frequency, beginsAt)
      gain.gain.setValueAtTime(0.0001, beginsAt)
      gain.gain.exponentialRampToValueAtTime(kind === 'correct' ? 0.16 : 0.11, beginsAt + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, endsAt)

      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(beginsAt)
      oscillator.stop(endsAt)
    })
  } catch {
    // Audio is optional and must never interrupt the exercise.
  }
}
