import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [verifyPassword, setVerifyPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== verifyPassword) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      await signup(username, password, verifyPassword)
      navigate('/campaigns')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display text-gold tracking-wide">⚔ DnD Warcraft</h1>
          <p className="text-gray-500 font-body text-sm mt-2">Create your account</p>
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
              minLength={3}
              className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2.5 text-sm font-body text-gray-200 placeholder-gray-600 focus:outline-none focus:border-gold/50"
              placeholder="At least 3 characters"
            />
          </div>
          <div>
            <label className="block text-gray-400 font-body text-sm mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={6}
              className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2.5 text-sm font-body text-gray-200 placeholder-gray-600 focus:outline-none focus:border-gold/50"
              placeholder="At least 6 characters"
            />
          </div>
          <div>
            <label className="block text-gray-400 font-body text-sm mb-1.5">Verify Password</label>
            <input
              type="password"
              value={verifyPassword}
              onChange={e => setVerifyPassword(e.target.value)}
              autoComplete="new-password"
              required
              className="w-full bg-dark-bg border border-dark-border rounded px-3 py-2.5 text-sm font-body text-gray-200 placeholder-gray-600 focus:outline-none focus:border-gold/50"
              placeholder="Repeat your password"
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
            {loading ? 'Creating account…' : 'Create Account'}
          </button>

          <p className="text-center text-gray-500 font-body text-xs">
            Already have an account?{' '}
            <Link to="/login" className="text-gold hover:text-gold-light transition-colors">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
