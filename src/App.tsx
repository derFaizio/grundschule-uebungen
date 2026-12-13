import { HashRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { GameProvider } from './game/GameContext'
import { Achievements } from './pages/Achievements'
import { ExercisePage } from './pages/ExercisePage'
import { Landing } from './pages/Landing'
import { NotFound } from './pages/NotFound'
import { SubjectPage } from './pages/SubjectPage'

export default function App() {
  return (
    <HashRouter>
      <GameProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Landing />} />
            <Route path="erfolge" element={<Achievements />} />
            <Route path=":subjectId" element={<SubjectPage />} />
            <Route path=":subjectId/:exerciseId" element={<ExercisePage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </GameProvider>
    </HashRouter>
  )
}
