import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
      navigate('/campaigns')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display text-gold tracking-wide">⚔ DnD Warcraft</h1>
          <p className="text-gray-500 font-body text-sm mt-2">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-dark-surface border border-dark-border rounded-lg px-6 py-8 space-y-5">
          <div>
            <label className="block text-gray-400 font-body text-sm mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              required
              className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2.5 text-sm font-body text-gray-200 placeholder-gray-600 focus:outline-none focus:border-gold/50"
              placeholder="Your username"
            />
          </div>
          <div>
            <label className="block text-gray-400 font-body text-sm mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2.5 text-sm font-body text-gray-200 placeholder-gray-600 focus:outline-none focus:border-gold/50"
              placeholder="Your password"
            />
          </div>

          {error && (
            <p className="text-red-400 font-body text-xs bg-red-900/20 border border-red-700/40 rounded px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-gold/90 text-dark-bg font-display text-sm rounded hover:bg-gold transition-colors disabled:opacity-50"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>

          <p className="text-center text-gray-500 font-body text-xs">
            No account?{' '}
            <Link to="/signup" className="text-gold hover:text-gold-light transition-colors">
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
