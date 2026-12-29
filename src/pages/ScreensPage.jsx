import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { listAllScreens, toggleScreenStatus } from '../api/superadminApi'
import StatusBadge from '../components/StatusBadge'

export default function ScreensPage() {
  const [screens, setScreens] = useState([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    listAllScreens({ search, status_filter: statusFilter, page, limit: 30 })
      .then((res) => {
        setScreens(res.data || [])
        setTotal(res.total || 0)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [search, statusFilter, page])

  const handleToggle = async (screen) => {
    setError('')
    try {
      await toggleScreenStatus(screen._id, !screen.is_active)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-espresso/10 px-6 py-5">
        <h1 className="text-2xl font-bold text-espresso text-balance">All Screens</h1>
        <p className="text-sm text-neutral-600 mt-0.5 text-pretty tabular-nums">{total} screens across all tenants.</p>
      </div>

      <div className="bg-white rounded-2xl border border-espresso/10 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-neutral-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search screens"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search screen name, ID, tenant, or site..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 text-sm outline-none focus:border-espresso"
          />
        </div>
        <select
          aria-label="Filter screens by status"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="px-3 py-2 rounded-lg border border-neutral-200 text-sm bg-white outline-none focus:border-espresso"
        >
          <option value="all">All Screens</option>
          <option value="online">Online Now</option>
          <option value="active">Enabled</option>
          <option value="inactive">Disabled</option>
        </select>
      </div>

      {error && <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>}

      <div className="bg-white rounded-2xl border border-espresso/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream/60 border-b border-espresso/10 text-[11px] text-neutral-600 uppercase">
              <tr>
                <th className="py-3 px-4 font-semibold">Screen</th>
                <th className="py-3 px-4 font-semibold">Tenant</th>
                <th className="py-3 px-4 font-semibold">Site</th>
                <th className="py-3 px-4 font-semibold">Resolution</th>
                <th className="py-3 px-4 font-semibold">Online</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-neutral-400">Loading screens...</td></tr>
              ) : screens.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-neutral-400">No screens found.</td></tr>
              ) : screens.map((s) => (
                <tr key={s._id} className="hover:bg-neutral-50/80">
                  <td className="py-3 px-4">
                    <Link to={`/screens/${encodeURIComponent(s._id)}`} className="block font-semibold text-espresso underline">
                      {s.mirror_name || 'Unnamed Screen'}
                    </Link>
                    <div className="text-[11px] font-mono text-neutral-400">{s._id}</div>
                  </td>
                  <td className="py-3 px-4">
                    <Link to={`/tenants/${s.tenant_id}`} className="font-medium text-espresso hover:underline block">
                      {s.tenant_name}
                    </Link>
                    <span className="text-xs text-neutral-500">{s.tenant_email}</span>
                  </td>
                  <td className="py-3 px-4 text-xs text-neutral-700">{s.site_name}</td>
                  <td className="py-3 px-4 text-xs font-mono tabular-nums">{s.mirror_width || 1920}×{s.mirror_height || 1080}</td>
                  <td className="py-3 px-4"><StatusBadge status={s.is_online ? 'online' : 'offline'} /></td>
                  <td className="py-3 px-4"><StatusBadge status={s.is_active ? 'active' : 'inactive'} /></td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggle(s)}
                      className="px-3 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-xs font-semibold cursor-pointer"
                    >
                      {s.is_active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
