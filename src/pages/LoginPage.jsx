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
    <div className="min-h-dvh flex items-center justify-center bg-[#0d1b2a] px-4">
      <div className="w-full max-w-sm bg-[#132438] rounded-xl border border-[#243e5c] p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="size-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
            <Lock className="size-4" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-100 text-balance">ScreenPilot Admin</h1>
            <p className="text-xs text-slate-400 text-pretty">Platform operations, tenants & billing</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3 rounded-lg bg-rose-950/70 border border-rose-800 text-rose-200 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="superadmin-email" className="block text-xs font-medium text-zinc-300 mb-1.5">Email or Username</label>
            <input
              id="superadmin-email"
              type="text"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin"
              className="w-full px-3 py-2 rounded-lg border border-zinc-700 bg-[#091421] text-slate-100 placeholder:text-slate-500 text-sm outline-none focus:border-zinc-100"
            />
          </div>

          <div>
            <label htmlFor="superadmin-password" className="block text-xs font-medium text-zinc-300 mb-1.5">Password</label>
            <input
              id="superadmin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3 py-2 rounded-lg border border-zinc-700 bg-[#091421] text-slate-100 placeholder:text-slate-500 text-sm outline-none focus:border-zinc-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
