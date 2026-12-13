export type SubjectId = 'deutsch' | 'english' | 'mathe'

export type Exercise = {
  id: string
  title: string
  description: string
  icon: string
}

export type Subject = {
  id: SubjectId
  name: string
  tagline: string
  icon: string
  color: string
  softColor: string
  exercises: Exercise[]
}

export const subjects: Subject[] = [
  {
    id: 'deutsch', name: 'Deutsch', tagline: 'Wörter, Sätze & spannende Geschichten', icon: '📚', color: '#7256d8', softColor: '#eee9ff',
    exercises: [
      { id: 'rechtschreibung', title: 'Rechtschreibung', description: 'Wörter richtig schreiben', icon: '✏️' },
      { id: 'wortarten', title: 'Wortarten', description: 'Nomen, Verben & Adjektive', icon: '🔤' },
      { id: 'artikel', title: 'der, die oder das?', description: 'Den richtigen Artikel finden', icon: '🏷️' },
      { id: 'satzbau', title: 'Satzbau', description: 'Wörter werden zu Sätzen', icon: '🧩' },
      { id: 'leseverstaendnis', title: 'Leseverständnis', description: 'Texte lesen und verstehen', icon: '🔎' },
    ],
  },
  {
    id: 'english', name: 'English', tagline: 'Words, numbers & little conversations', icon: '🌍', color: '#168b76', softColor: '#dff8f2',
    exercises: [
      { id: 'vocabulary', title: 'Vocabulary', description: 'Discover useful new words', icon: '💬' },
      { id: 'colours-numbers', title: 'Colours & Numbers', description: 'Colourful counting practice', icon: '🌈' },
      { id: 'animals', title: 'Animals', description: 'Meet animals in English', icon: '🦊' },
      { id: 'sentences', title: 'Simple Sentences', description: 'Build your first sentences', icon: '🪄' },
      { id: 'listening', title: 'Listening', description: 'Listen and understand', icon: '🎧' },
    ],
  },
  {
    id: 'mathe', name: 'Mathe', tagline: 'Zahlen, Formen & knifflige Aufgaben', icon: '🔢', color: '#df6f38', softColor: '#fff0e6',
    exercises: [
      { id: 'einmaleins', title: 'Einmaleins', description: 'Malnehmen leicht gemacht', icon: '✖️' },
      { id: 'mal-matrix', title: 'Mal-Matrix', description: '10 Karten in der 10 × 10 Tabelle aufdecken', icon: '🎴' },
      { id: 'plus-minus', title: 'Plus & Minus', description: 'Rechnen bis 1000', icon: '➕' },
      { id: 'geteilt', title: 'Geteilt', description: 'Zahlen fair verteilen', icon: '➗' },
      { id: 'textaufgaben', title: 'Textaufgaben', description: 'Rechenrätsel lösen', icon: '💡' },
      { id: 'uhrzeit-geld', title: 'Uhrzeit & Geld', description: 'Im Alltag sicher rechnen', icon: '🕓' },
      { id: 'geometrie', title: 'Geometrie', description: 'Formen entdecken', icon: '📐' },
      { id: 'druckbogen', title: 'Druckbogen', description: 'Deinen eigenen Mathe-Mix ausdrucken', icon: '🖨️' },
    ],
  },
]

export const subjectById = (id: string) => subjects.find((subject) => subject.id === id)
