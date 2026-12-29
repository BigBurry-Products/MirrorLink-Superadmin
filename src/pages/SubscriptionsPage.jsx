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
      <div className="bg-surface rounded-lg border border-line px-6 py-5">
        <h1 className="text-2xl font-medium text-ink text-balance">Subscription Tracking</h1>
        <p className="text-sm text-muted mt-0.5 text-pretty">Monitor billing cycles, Razorpay status, renewals, and cancellations.</p>
      </div>

      <div className="bg-surface rounded-lg border border-line p-4 flex flex-col md:flex-row md:flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="size-4 text-muted absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search subscriptions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tenant, email, or Razorpay subscription ID..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-line text-sm outline-none focus:border-control"
          />
        </div>
        <select
          aria-label="Filter by plan"
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-line text-sm bg-surface outline-none focus:border-control"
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
                <p className="record-empty" role="status">Loading subscriptions...</p>
              ) : rows.length === 0 ? (
                <p className="record-empty" role="status">No subscriptions found.</p>
              ) : rows.map((r) => (
                <article key={r.tenant_id} className="record-card">
                  <div className="record-title"><Link to={`/tenants/${r.tenant_id}`} className="font-medium text-ink hover:underline block">
                      {r.tenant_name}
                    </Link>
                    <span className="text-xs text-muted">{r.tenant_email}</span></div>
                  <div className="record-field"><span className="record-label">Plan</span><div><div className="text-xs font-medium text-ink">{r.plan_name}</div>
                    <div className="text-[11px] text-muted">{formatCurrency(r.amount, r.currency)}</div></div></div>
                  <div className="record-field"><span className="record-label">Status</span><div><div className="flex items-center gap-1.5 flex-wrap">
                      <StatusBadge status={r.status} />
                      {r.cancel_at_cycle_end && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-warningpanel text-warning border border-warningline">
                          Cancels at end
                        </span>
                      )}
                    </div></div></div>
                  <div className="record-field record-wide"><span className="record-label">Razorpay Sub ID</span><div>{r.razorpay_subscription_id || '—'}</div></div>
                  <div className="record-field"><span className="record-label">Cycle End</span><div>{formatDate(r.current_end)}</div></div>
                  <div className="record-field"><span className="record-label">Paid Cycles</span><div>{r.paid_count || 0}{r.total_count ? ` / ${r.total_count}` : ''}</div></div>
                  <div className="record-actions"><button
                      type="button"
                      onClick={() => setEditingSub(r)}
                      className="px-2.5 py-1 rounded-lg border border-line hover:bg-raised text-xs font-medium text-ink cursor-pointer"
                    >
                      Change Plan
                    </button></div>
                </article>
              ))}
            </div>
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
