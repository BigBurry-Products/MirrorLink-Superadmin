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
      <div className="bg-white rounded-2xl border border-espresso/10 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-espresso text-balance">Tenants</h1>
          <p className="text-sm text-neutral-600 mt-0.5 text-pretty tabular-nums">{total} registered administrator accounts.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-espresso/10 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-neutral-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search tenants"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by name, email, username, phone, or ID..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 text-sm outline-none focus:border-espresso"
          />
        </div>
        <select
          aria-label="Filter by plan"
          value={planFilter}
          onChange={(e) => { setPlanFilter(e.target.value); setPage(1) }}
          className="px-3 py-2 rounded-lg border border-neutral-200 text-sm bg-white outline-none focus:border-espresso"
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
          className="px-3 py-2 rounded-lg border border-neutral-200 text-sm bg-white outline-none focus:border-espresso"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="free">Free</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {error && <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>}

      <div className="bg-white rounded-2xl border border-espresso/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-cream/60 border-b border-espresso/10 text-[11px] text-neutral-600 uppercase">
              <tr>
                <th className="py-3 px-4 font-semibold">Tenant</th>
                <th className="py-3 px-4 font-semibold">Plan</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Sites</th>
                <th className="py-3 px-4 font-semibold text-right">Screens (Online)</th>
                <th className="py-3 px-4 font-semibold text-right">Contents</th>
                <th className="py-3 px-4 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-neutral-400">Loading tenants...</td></tr>
              ) : tenants.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-neutral-400">No tenants match your filters.</td></tr>
              ) : tenants.map((t) => (
                <tr key={t._id} className="hover:bg-neutral-50/80">
                  <td className="py-3 px-4">
                    <Link to={`/tenants/${t._id}`} className="font-semibold text-espresso hover:underline block">
                      {t.full_name || t.username || 'Unnamed'}
                    </Link>
                    <span className="text-xs text-neutral-500">{t.email || t.username}</span>
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-neutral-800">{t.plan?.name}</td>
                  <td className="py-3 px-4"><StatusBadge status={t.subscription_status} /></td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{t.sites_count}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                    {t.screens_count} <span className="text-emerald-600">({t.online_screens_count})</span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">{t.contents_count + (t.menus_count || 0)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTenant(t)}
                        className="px-2.5 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-xs font-semibold text-neutral-700 cursor-pointer"
                      >
                        Change Plan
                      </button>
                      <Link
                        to={`/tenants/${t._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-xs font-semibold text-espresso"
                      >
                        Inspect <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {total > 25 && (
          <div className="px-4 py-3 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-600">
            <span>Page {page} of {Math.ceil(total / 25)}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-lg border border-neutral-200 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page * 25 >= total}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-neutral-200 disabled:opacity-40 cursor-pointer"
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
