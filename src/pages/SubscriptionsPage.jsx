import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { listPlans, listSubscriptions } from '../api/superadminApi'
import StatusBadge, { formatCurrency, formatDate } from '../components/StatusBadge'
import UpdateSubscriptionModal from '../components/UpdateSubscriptionModal'

export default function SubscriptionsPage() {
  const [rows, setRows] = useState([])
  const [plans, setPlans] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [planFilter, setPlanFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingSub, setEditingSub] = useState(null)

  const loadSubscriptions = () => {
    setLoading(true)
    setError('')
    listSubscriptions({ search, status_filter: statusFilter, plan_filter: planFilter })
      .then((res) => setRows(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    listPlans().then((res) => setPlans(res.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    loadSubscriptions()
  }, [search, statusFilter, planFilter])

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-espresso/10 px-6 py-5">
        <h1 className="text-2xl font-bold text-espresso text-balance">Subscription Tracking</h1>
        <p className="text-sm text-neutral-600 mt-0.5 text-pretty">Monitor billing cycles, Razorpay status, renewals, and cancellations.</p>
      </div>

      <div className="bg-white rounded-2xl border border-espresso/10 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-neutral-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search subscriptions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tenant, email, or Razorpay subscription ID..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-neutral-200 text-sm outline-none focus:border-espresso"
          />
        </div>
        <select
          aria-label="Filter by plan"
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-neutral-200 text-sm bg-white outline-none focus:border-espresso"
        >
          <option value="all">All Plans</option>
          {plans.map((p) => (
            <option key={p.plan_id} value={p.plan_id}>{p.name}</option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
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
                <th className="py-3 px-4 font-semibold">Razorpay Sub ID</th>
                <th className="py-3 px-4 font-semibold">Cycle End</th>
                <th className="py-3 px-4 font-semibold text-right">Paid Cycles</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-neutral-400">Loading subscriptions...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-neutral-400">No subscriptions found.</td></tr>
              ) : rows.map((r) => (
                <tr key={r.tenant_id} className="hover:bg-neutral-50/80">
                  <td className="py-3 px-4">
                    <Link to={`/tenants/${r.tenant_id}`} className="font-semibold text-espresso hover:underline block">
                      {r.tenant_name}
                    </Link>
                    <span className="text-xs text-neutral-500">{r.tenant_email}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-xs font-semibold text-neutral-900">{r.plan_name}</div>
                    <div className="text-[11px] text-neutral-500">{formatCurrency(r.amount, r.currency)}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <StatusBadge status={r.status} />
                      {r.cancel_at_cycle_end && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          Cancels at end
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-neutral-600">
                    {r.razorpay_subscription_id || '—'}
                  </td>
                  <td className="py-3 px-4 text-xs text-neutral-600">{formatDate(r.current_end)}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs">
                    {r.paid_count || 0}{r.total_count ? ` / ${r.total_count}` : ''}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setEditingSub(r)}
                      className="px-2.5 py-1 rounded-lg border border-neutral-200 hover:bg-neutral-100 text-xs font-semibold text-espresso cursor-pointer"
                    >
                      Change Plan
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <UpdateSubscriptionModal
        open={Boolean(editingSub)}
        tenantId={editingSub?.tenant_id}
        tenantName={editingSub?.tenant_name || editingSub?.tenant_email}
        currentPlanId={editingSub?.plan_id}
        currentStatus={editingSub?.status}
        plans={plans}
        onClose={() => setEditingSub(null)}
        onSaved={loadSubscriptions}
      />
    </div>
  )
}
