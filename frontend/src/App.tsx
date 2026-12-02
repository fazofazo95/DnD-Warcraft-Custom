import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import NavBar from './components/NavBar'
import CharacterList from './pages/CharacterList'
import CharacterCreate from './pages/CharacterCreate'
import CharacterDetail from './pages/CharacterDetail'
import FeatList from './pages/FeatList'
import SpellList from './pages/SpellList'
import ClassList from './pages/ClassList'
import RaceList from './pages/RaceList'
import CampaignList from './pages/CampaignList'
import CampaignCreate from './pages/CampaignCreate'
import CampaignDetail from './pages/CampaignDetail'
import LevelUp from './pages/LevelUp'
import Login from './pages/Login'
import Signup from './pages/Signup'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center">
      <p className="text-gray-500 font-body">Loading…</p>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/feats" element={<><NavBar /><FeatList /></>} />
      <Route path="/spells" element={<><NavBar /><SpellList /></>} />
      <Route path="/classes" element={<><NavBar /><ClassList /></>} />
      <Route path="/races" element={<><NavBar /><RaceList /></>} />

      {/* Protected */}
      <Route path="/" element={<Navigate to="/campaigns" replace />} />
      <Route path="/campaigns" element={<RequireAuth><NavBar /><CampaignList /></RequireAuth>} />
      <Route path="/campaigns/create" element={<RequireAuth><CampaignCreate /></RequireAuth>} />
      <Route path="/campaigns/:id" element={<RequireAuth><NavBar /><CampaignDetail /></RequireAuth>} />
      <Route path="/characters" element={<RequireAuth><NavBar /><CharacterList /></RequireAuth>} />
      <Route path="/create" element={<RequireAuth><CharacterCreate /></RequireAuth>} />
      <Route path="/characters/:id" element={<RequireAuth><NavBar /><CharacterDetail /></RequireAuth>} />
      <Route path="/characters/:id/levelup" element={<RequireAuth><LevelUp /></RequireAuth>} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
