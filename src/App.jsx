import { Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar'
import PlanPage from './pages/PlanPage'
import ProfilePage from './pages/ProfilePage'

function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<ProfilePage />} />
        <Route path="/plan" element={<PlanPage />} />
        {/* Any unknown address goes back to the form */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
