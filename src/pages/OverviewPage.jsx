import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Building2, Monitor, FolderKanban, CreditCard, ArrowRight, RefreshCw } from 'lucide-react'
import { getDashboardOverview } from '../api/superadminApi'
import StatusBadge, { formatCurrency } from '../components/StatusBadge'

export default function OverviewPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
      value: `${m.online_screens ?? 0} / ${m.total_screens ?? 0}`,
      sub: `${m.active_screens ?? 0} enabled`,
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
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-espresso">Platform Overview</h1>
          <p className="text-sm text-neutral-500">Live snapshot across all tenants, screens, media, and subscriptions.</p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white rounded-2xl border border-neutral-200 p-5 hover:border-espresso/40 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">{card.label}</span>
                <div className="w-9 h-9 rounded-xl bg-cream text-espresso flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-espresso">{card.value}</div>
                <div className="text-xs text-neutral-500 mt-0.5">{card.sub}</div>
              </div>
            </Link>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-neutral-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-espresso">Plan Distribution</h2>
            <Link to="/plans" className="text-xs font-semibold text-espresso hover:underline inline-flex items-center gap-1">
              Manage <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.plan_breakdown || []).map((row) => (
              <div key={row.plan_id} className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 border border-neutral-100">
                <div>
                  <div className="text-sm font-semibold text-neutral-900">{row.name}</div>
                  <div className="text-xs text-neutral-500">{formatCurrency(row.amount, 'INR')}/mo</div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 text-xs font-bold text-espresso">
                  {row.count} tenants
                </span>
              </div>
            ))}
            {!loading && !(data?.plan_breakdown || []).length && (
              <p className="text-xs text-neutral-500">No plan data available.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-neutral-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-espresso">Recent Tenants</h2>
            <Link to="/tenants" className="text-xs font-semibold text-espresso hover:underline inline-flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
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
        </div>
      </div>
    </div>
  )
}
