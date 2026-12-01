import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/campaigns" replace />} />
        <Route path="/characters" element={<><NavBar /><CharacterList /></>} />
        <Route path="/feats" element={<><NavBar /><FeatList /></>} />
        <Route path="/spells" element={<><NavBar /><SpellList /></>} />
        <Route path="/classes" element={<><NavBar /><ClassList /></>} />
        <Route path="/races" element={<><NavBar /><RaceList /></>} />
        <Route path="/create" element={<CharacterCreate />} />
        <Route path="/characters/:id" element={<><NavBar /><CharacterDetail /></>} />
        <Route path="/characters/:id/levelup" element={<LevelUp />} />
        <Route path="/campaigns" element={<><NavBar /><CampaignList /></>} />
        <Route path="/campaigns/create" element={<CampaignCreate />} />
        <Route path="/campaigns/:id" element={<><NavBar /><CampaignDetail /></>} />
      </Routes>
    </BrowserRouter>
  )
}
