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
      <div className="bg-surface rounded-lg border border-line px-6 py-5">
        <h1 className="text-2xl font-medium text-ink text-balance">All Screens</h1>
        <p className="text-sm text-muted mt-0.5 text-pretty tabular-nums">{total} screens across all tenants.</p>
      </div>

      <div className="bg-surface rounded-lg border border-line p-4 flex flex-col md:flex-row md:flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="size-4 text-muted absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search screens"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search screen name, ID, tenant, or site..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-line text-sm outline-none focus:border-control"
          />
        </div>
        <select
          aria-label="Filter screens by status"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="px-3 py-2 rounded-lg border border-line text-sm bg-surface outline-none focus:border-control"
        >
          <option value="all">All Screens</option>
          <option value="online">Online Now</option>
          <option value="active">Enabled</option>
          <option value="inactive">Disabled</option>
        </select>
      </div>

      {error && <div role="alert" className="p-4 rounded-lg bg-dangerpanel border border-dangerline text-danger text-sm">{error}</div>}

      <div className="space-y-3 min-w-0">
        <div className="min-w-0">
          <div className="record-grid">
              {loading ? (
                <p className="record-empty" role="status">Loading screens...</p>
              ) : screens.length === 0 ? (
                <p className="record-empty" role="status">No screens found.</p>
              ) : screens.map((s) => (
                <article key={s._id} className="record-card">
                  <div className="record-title"><Link to={`/screens/${encodeURIComponent(s._id)}`} className="block font-medium text-ink underline">
                      {s.mirror_name || 'Unnamed Screen'}
                    </Link>
                    <div className="text-[11px] font-mono text-muted">{s._id}</div></div>
                  <div className="record-field record-wide"><span className="record-label">Tenant</span><div><Link to={`/tenants/${s.tenant_id}`} className="font-medium text-ink hover:underline block">
                      {s.tenant_name}
                    </Link>
                    <span className="text-xs text-muted">{s.tenant_email}</span></div></div>
                  <div className="record-field"><span className="record-label">Site</span><div>{s.site_name}</div></div>
                  <div className="record-field"><span className="record-label">Resolution</span><div>{s.mirror_width || 1920}×{s.mirror_height || 1080}</div></div>
                  <div className="record-field"><span className="record-label">Online</span><div><StatusBadge status={s.is_online ? 'online' : 'offline'} /></div></div>
                  <div className="record-field"><span className="record-label">Status</span><div><StatusBadge status={s.is_active ? 'active' : 'inactive'} /></div></div>
                  <div className="record-actions"><button
                      type="button"
                      onClick={() => handleToggle(s)}
                      className="px-3 py-1 rounded-lg border border-line hover:bg-raised text-xs font-medium cursor-pointer"
                    >
                      {s.is_active ? 'Disable' : 'Enable'}
                    </button></div>
                </article>
              ))}
            </div>
        </div>
      </div>
    </div>
  )
}
