import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { loginSuperadmin, setSession } from '../api/superadminApi'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginSuperadmin(email, password)
      setSession(res.token, res.admin)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Sign in failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="size-10 rounded-xl bg-espresso text-white flex items-center justify-center shrink-0">
            <Lock className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-espresso text-balance">ScreenPilot Superadmin</h1>
            <p className="text-xs text-neutral-500 text-pretty">Platform operations, tenants & billing</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="superadmin-email" className="block text-xs font-semibold text-neutral-700 mb-1">Email or Username</label>
            <input
              id="superadmin-email"
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm outline-none focus:border-espresso"
            />
          </div>

          <div>
            <label htmlFor="superadmin-password" className="block text-xs font-semibold text-neutral-700 mb-1">Password</label>
            <input
              id="superadmin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-sm outline-none focus:border-espresso"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-espresso hover:bg-neutral-800 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
