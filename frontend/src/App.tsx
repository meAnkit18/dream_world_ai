import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import WorldPage from './pages/WorldPage'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/world/:worldId" element={<WorldPage />} />
      </Routes>
    </div>
  )
}
