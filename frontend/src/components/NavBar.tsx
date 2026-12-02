import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const NAV_LINKS = [
  { to: '/campaigns',  label: 'Campaigns' },
  { to: '/characters', label: 'Characters' },
  { to: '/feats',      label: 'Feats' },
  { to: '/spells',     label: 'Spells' },
  { to: '/classes',    label: 'Classes' },
  { to: '/races',      label: 'Races' },
]

export default function NavBar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="border-b border-dark-border bg-dark-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <span className="text-lg sm:text-xl font-display text-gold tracking-wide shrink-0">
            ⚔ DnD Warcraft
          </span>

          {/* Desktop nav */}
          <nav className="hidden sm:flex gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded font-display text-sm transition-colors ${
                    isActive ? 'bg-gold/15 text-gold' : 'text-gray-400 hover:text-gray-200 hover:bg-dark-card'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop right side */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => navigate('/create')}
              className="px-4 py-2 bg-gold text-dark-bg font-display text-sm rounded hover:bg-gold-light transition-colors"
            >
              + New Character
            </button>
            {user && (
              <div className="flex items-center gap-2 ml-1">
                <span className="text-xs font-body text-gray-400">
                  {user.username}
                  {user.role === 'admin' && (
                    <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] bg-gold/20 text-gold font-display">ADMIN</span>
                  )}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-xs font-body text-gray-500 hover:text-red-400 transition-colors"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>

          {/* Mobile: New Character + hamburger */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              onClick={() => navigate('/create')}
              className="px-3 py-1.5 bg-gold text-dark-bg font-display text-xs rounded"
            >
              + New
            </button>
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="p-2 text-gray-400 hover:text-white transition-colors"
              aria-label="Menu"
            >
              <div className="space-y-1">
                <span className={`block w-5 h-0.5 bg-current transition-transform ${menuOpen ? 'translate-y-1.5 rotate-45' : ''}`} />
                <span className={`block w-5 h-0.5 bg-current transition-opacity ${menuOpen ? 'opacity-0' : ''}`} />
                <span className={`block w-5 h-0.5 bg-current transition-transform ${menuOpen ? '-translate-y-1.5 -rotate-45' : ''}`} />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="sm:hidden border-t border-dark-border bg-dark-bg px-4 py-3 space-y-1">
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded font-display text-sm transition-colors ${
                  isActive ? 'bg-gold/15 text-gold' : 'text-gray-300 hover:text-white hover:bg-dark-card'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          {user && (
            <div className="pt-2 border-t border-dark-border mt-2 flex items-center justify-between px-1">
              <span className="text-xs font-body text-gray-400">{user.username}</span>
              <button onClick={handleLogout} className="text-xs font-body text-gray-500 hover:text-red-400 transition-colors">
                Sign out
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
