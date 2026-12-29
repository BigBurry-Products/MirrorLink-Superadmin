import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ChevronRight } from 'lucide-react'
import { listPlans, listTenants } from '../api/superadminApi'
import StatusBadge from '../components/StatusBadge'
import UpdateSubscriptionModal from '../components/UpdateSubscriptionModal'

export default function TenantsPage() {
  const [tenants, setTenants] = useState([])
  const [plans, setPlans] = useState([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [planFilter, setPlanFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingTenant, setEditingTenant] = useState(null)

  const loadTenants = () => {
    setLoading(true)
    setError('')
    listTenants({ search, plan_filter: planFilter, status_filter: statusFilter, page, limit: 25 })
      .then((res) => {
        setTenants(res.data || [])
        setTotal(res.total || 0)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    listPlans().then((res) => setPlans(res.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    loadTenants()
  }, [search, planFilter, statusFilter, page])

  return (
    <div className="space-y-5">
      <div className="bg-surface rounded-lg border border-line px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-ink text-balance">Tenants</h1>
          <p className="text-sm text-muted mt-0.5 text-pretty tabular-nums">{total} registered administrator accounts.</p>
        </div>
      </div>

      <div className="bg-surface rounded-lg border border-line p-4 flex flex-col md:flex-row md:flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="size-4 text-muted absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search tenants"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name, email, username, phone, or ID..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-line text-sm outline-none focus:border-control"
          />
        </div>
        <select
          aria-label="Filter by plan"
          value={planFilter}
          onChange={(e) => { setPlanFilter(e.target.value); setPage(1) }}
          className="px-3 py-2 rounded-lg border border-line text-sm bg-surface outline-none focus:border-control"
        >
          <option value="all">All Plans</option>
          {plans.map((p) => (
            <option key={p.plan_id} value={p.plan_id}>{p.name}</option>
          ))}
        </select>
        <select
          aria-label="Filter by subscription status"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
          className="px-3 py-2 rounded-lg border border-line text-sm bg-surface outline-none focus:border-control"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="free">Free</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {error && <div role="alert" className="p-4 rounded-lg bg-dangerpanel border border-dangerline text-danger text-sm">{error}</div>}

      <div className="space-y-3 min-w-0">
        <div className="min-w-0">
          <div className="record-grid">
              {loading ? (
                <p className="record-empty" role="status">Loading tenants...</p>
              ) : tenants.length === 0 ? (
                <p className="record-empty" role="status">No tenants match your filters.</p>
              ) : tenants.map((t) => (
                <article key={t._id} className="record-card">
                  <div className="record-title"><Link to={`/tenants/${t._id}`} className="font-medium text-ink hover:underline block">
                      {t.full_name || t.username || 'Unnamed'}
                    </Link>
                    <span className="text-xs text-muted">{t.email || t.username}</span></div>
                  <div className="record-field"><span className="record-label">Plan</span><div>{t.plan?.name}</div></div>
                  <div className="record-field"><span className="record-label">Status</span><div><StatusBadge status={t.subscription_status} /></div></div>
                  <div className="record-field"><span className="record-label">Sites</span><div>{t.sites_count}</div></div>
                  <div className="record-field"><span className="record-label">Screens (Online)</span><div>{t.screens_count} <span className="text-success">({t.online_screens_count})</span></div></div>
                  <div className="record-field"><span className="record-label">Contents</span><div>{t.contents_count + (t.menus_count || 0)}</div></div>
                  <div className="record-actions"><div className="inline-flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTenant(t)}
                        className="px-2.5 py-1 rounded-lg border border-line hover:bg-raised text-xs font-medium text-ink cursor-pointer"
                      >
                        Change Plan
                      </button>
                      <Link
                        to={`/tenants/${t._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line hover:bg-raised text-xs font-medium text-ink"
                      >
                        Inspect <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div></div>
                </article>
              ))}
            </div>
        </div>

        {total > 25 && (
          <div className="px-4 py-3 border-t border-line flex items-center justify-between text-xs text-muted">
            <span>Page {page} of {Math.ceil(total / 25)}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-line disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page * 25 >= total}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-line disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <UpdateSubscriptionModal
        open={Boolean(editingTenant)}
        tenantId={editingTenant?._id}
        tenantName={editingTenant?.full_name || editingTenant?.username || editingTenant?.email}
        currentPlanId={editingTenant?.plan?.plan_id}
        currentStatus={editingTenant?.subscription_status}
        plans={plans}
        onClose={() => setEditingTenant(null)}
        onSaved={loadTenants}
      />
    </div>
  )
}
