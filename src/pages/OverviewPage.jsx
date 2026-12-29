import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Building2, Monitor, FolderKanban, CreditCard, ArrowRight, RefreshCw } from 'lucide-react'
import { getDashboardOverview } from '../api/superadminApi'
import StatusBadge, { formatCurrency } from '../components/StatusBadge'
import ScreenPresenceDetails from './ScreenPresenceDetails'

const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 })

function ScreenStatusChart({ metrics, loading, onDetails }) {
  const enabled = metrics?.active_screens || 0
  const live = Math.min(metrics?.online_screens || 0, enabled)
  const offline = enabled - live
  const share = enabled ? live / enabled : 0

  return (
    <section className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-5" aria-labelledby="screen-status-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="screen-status-heading" className="text-sm font-bold text-espresso text-balance">Live Screens</h2>
        <button type="button" onClick={onDetails} aria-haspopup="dialog"
          className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold text-espresso hover:bg-neutral-50">
          Details <ArrowRight className="size-3" aria-hidden="true" />
        </button>
      </div>
      {enabled > 0 ? (
        <div className="flex flex-wrap items-center gap-5">
          <div aria-hidden="true" className="size-28 shrink-0 rounded-full"
            style={{ background: `conic-gradient(#059669 ${share * 100}%, #fbbf24 0)` }} />
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-espresso tabular-nums">{live} of {enabled} enabled screens live</p>
            <ul className="mt-2 space-y-2 text-sm text-neutral-700 tabular-nums">
              <li className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                {live} live · {percent.format(share)}
              </li>
              <li className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-amber-400" aria-hidden="true" />
                {offline} offline · {percent.format(offline / enabled)}
              </li>
            </ul>
          </div>
        </div>
      ) : <p className="text-sm text-neutral-500 text-pretty">{loading ? 'Loading screens…' : 'No enabled screens to chart.'}</p>}
    </section>
  )
}

function PlanDistributionChart({ plans, loading }) {
  const total = plans.reduce((sum, plan) => sum + plan.count, 0)
  const sorted = [...plans].sort((a, b) => Number(a.plan_id == null) - Number(b.plan_id == null) || b.count - a.count)

  return (
    <section className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-5" aria-labelledby="plan-distribution-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="plan-distribution-heading" className="text-sm font-bold text-espresso text-balance">Plan Distribution</h2>
        <Link to="/plans" className="inline-flex items-center gap-1 text-xs font-semibold text-espresso hover:underline">
          Manage plans <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </div>
      {plans.length ? (
        <ul className="space-y-3">
          {sorted.map(plan => {
            const share = total ? plan.count / total : 0
            return (
              <li key={plan.plan_id ?? 'old-plans'}>
                <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
                  <span className="font-semibold text-neutral-900">{plan.name}</span>
                  <span className="tabular-nums text-neutral-600">
                    {plan.count} {plan.count === 1 ? 'tenant' : 'tenants'} · {percent.format(share)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
                  <div className={`h-full rounded-full ${plan.plan_id == null ? "bg-amber-500" : "bg-emerald-600"}`} style={{ width: `${share * 100}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      ) : <p className="text-xs text-neutral-500">{loading ? 'Loading plans…' : 'No plan data available.'}</p>}
    </section>
  )
}

export default function OverviewPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showScreenDetails, setShowScreenDetails] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await getDashboardOverview()
      setData(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const m = data?.metrics || {}
  const cards = [
    {
      label: 'Total Tenants',
      value: m.total_tenants ?? '—',
      sub: "Registered accounts",
      icon: Users,
      to: '/tenants',
    },
    {
      label: 'Active Paid Subs',
      value: m.active_paid_subscriptions ?? '—',
      sub: `Est. MRR ${formatCurrency(m.estimated_mrr_inr || 0, 'INR')}`,
      icon: CreditCard,
      to: '/subscriptions',
    },
    {
      label: 'Total Sites',
      value: m.total_sites ?? '—',
      sub: 'Across all tenants',
      icon: Building2,
      to: '/tenants',
    },
    {
      label: 'Screens (Online / Total)',
      value: data ? `${m.online_screens} / ${m.total_screens}` : '—',
      sub: data ? `${m.active_screens} enabled · online means seen in the last 35s` : 'Online means seen in the last 35s',
      icon: Monitor,
      to: '/screens',
    },
    {
      label: 'Contents & Menus',
      value: (m.total_contents ?? 0) + (m.total_menus ?? 0),
      sub: `${m.total_contents ?? 0} media, ${m.total_menus ?? 0} menus`,
      icon: FolderKanban,
      to: '/contents',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-espresso/10 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-espresso text-balance">Platform Overview</h1>
          <p className="text-sm text-neutral-600 mt-0.5 text-pretty">Live snapshot across all tenants, screens, media, and subscriptions.</p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-espresso/15 bg-cream/60 hover:bg-cream text-xs font-semibold text-espresso cursor-pointer disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group bg-white rounded-2xl border border-espresso/10 p-5 hover:border-espresso/30 hover:bg-cream/30 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-neutral-500 uppercase">{card.label}</span>
                <div className="size-8 rounded-lg bg-cream text-espresso border border-espresso/10 flex items-center justify-center shrink-0">
                  <Icon className="size-4" aria-hidden="true" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-espresso tabular-nums">{card.value}</div>
                <div className="text-xs text-neutral-500 mt-1 text-pretty">{card.sub}</div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ScreenStatusChart metrics={data?.metrics} loading={loading} onDetails={() => setShowScreenDetails(true)} />
        <PlanDistributionChart plans={data?.plan_breakdown || []} loading={loading} />
      </div>

      {showScreenDetails && <ScreenPresenceDetails onClose={() => setShowScreenDetails(false)} />}

      <section className="rounded-2xl border border-neutral-200 bg-white p-5" aria-labelledby="recent-tenants-heading">
        <div className="flex items-center justify-between mb-4">
          <h2 id="recent-tenants-heading" className="text-sm font-bold text-espresso text-balance">Recent Tenants</h2>
          <Link to="/tenants" className="text-xs font-semibold text-espresso hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="size-3" aria-hidden="true" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 text-xs text-neutral-500 uppercase">
                <th className="py-2 pr-4 font-semibold">Tenant</th>
                <th className="py-2 pr-4 font-semibold">Plan</th>
                <th className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {(data?.recent_tenants || []).map((t) => (
                <tr key={t._id} className="hover:bg-neutral-50">
                  <td className="py-2.5 pr-4">
                    <Link to={`/tenants/${t._id}`} className="font-semibold text-espresso hover:underline block">
                      {t.full_name || t.username || t.email}
                    </Link>
                    <span className="text-xs text-neutral-500">{t.email || t.username}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-xs font-medium text-neutral-700">{t.plan?.name}</td>
                  <td className="py-2.5">
                    <StatusBadge status={t.subscription_status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
