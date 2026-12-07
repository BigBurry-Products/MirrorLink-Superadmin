import React, { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { deletePlan, listPlans, savePlan } from '../api/superadminApi'
import { formatCurrency } from '../components/StatusBadge'

const EMPTY_FORM = {
  plan_id: '',
  name: '',
  amount: 0,
  currency: 'INR',
  period: 'monthly',
  razorpay_plan_id: '',
  sites: 1,
  mirrors_per_site: 1,
  max_mirrors: 1,
  total_contents: '',
  description: '',
  benefits: '',
}

export default function PlansPage() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    setError('')
    listPlans()
      .then((res) => setPlans(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (plan) => {
    setForm({
      plan_id: plan.plan_id || '',
      name: plan.name || '',
      amount: plan.amount ?? 0,
      currency: plan.currency || 'INR',
      period: plan.period || 'monthly',
      razorpay_plan_id: plan.razorpay_plan_id || '',
      sites: plan.sites ?? '',
      mirrors_per_site: plan.mirrors_per_site ?? '',
      max_mirrors: plan.max_mirrors ?? '',
      total_contents: plan.total_contents ?? '',
      description: plan.description || '',
      benefits: Array.isArray(plan.benefits) ? plan.benefits.join('\n') : '',
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await savePlan(form)
      setModalOpen(false)
      load()
      if (res.warning) setError(res.warning)
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete plan "${plan.name}"?`)) return
    try {
      const res = await deletePlan(plan.plan_id || plan._id)
      load()
      if (res.warning) setError(res.warning)
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-espresso">Subscription Plans</h1>
          <p className="text-sm text-neutral-500">Manage pricing tiers, limits, and active subscriber counts.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-espresso hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Plan
        </button>
      </div>

      {error && <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>}

      {loading ? (
        <div className="py-12 text-center text-sm text-neutral-400">Loading plans...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {plans.map((p) => (
            <div key={p._id || p.plan_id} className="bg-white rounded-2xl border border-neutral-200 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-espresso">{p.name}</h2>
                    <div className="text-[11px] font-mono text-neutral-400">{p.plan_id}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-cream text-espresso text-xs font-bold">
                    {p.subscribers_count || 0} tenants
                  </span>
                </div>
                <div className="mt-3 text-2xl font-bold text-neutral-900">
                  {formatCurrency(p.amount, p.currency || 'INR')}
                  <span className="text-xs font-normal text-neutral-500"> / {p.period || 'monthly'}</span>
                </div>
                <p className="text-xs text-neutral-600 mt-2">{p.description}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs bg-neutral-50 rounded-xl p-3 border border-neutral-100">
                  <div>Sites: <strong>{p.sites ?? 'Unlimited'}</strong></div>
                  <div>Screens/Site: <strong>{p.mirrors_per_site ?? 'Unlimited'}</strong></div>
                  <div>Max Screens: <strong>{p.max_mirrors ?? 'Unlimited'}</strong></div>
                  <div>Total Media: <strong>{p.total_contents ?? 'Unlimited'}</strong></div>
                  <div className="col-span-2 truncate">
                    Razorpay Plan ID: <strong className="font-mono">{p.razorpay_plan_id || 'Not set'}</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 my-8">
            <h2 className="text-lg font-bold text-espresso">Save Subscription Plan</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Plan ID</label>
                <input
                  required
                  value={form.plan_id}
                  onChange={(e) => setForm({ ...form, plan_id: e.target.value })}
                  placeholder="mirrorlink-pro-monthly"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Display Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="ScreenPilot Pro"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Currency</label>
                <input
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Sites (blank = unlimited)</label>
                <input
                  type="number"
                  value={form.sites}
                  onChange={(e) => setForm({ ...form, sites: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Max Screens (blank = unlimited)</label>
                <input
                  type="number"
                  value={form.max_mirrors}
                  onChange={(e) => setForm({ ...form, max_mirrors: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Razorpay Plan ID <span className="font-normal text-neutral-400">(leave blank to auto-create on Razorpay)</span>
                </label>
                <input
                  value={form.razorpay_plan_id}
                  onChange={(e) => setForm({ ...form, razorpay_plan_id: e.target.value })}
                  placeholder="Auto-generated (plan_...)"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm font-mono"
                />
                <p className="text-[11px] text-neutral-400 mt-1">
                  Razorpay plans are immutable; changing amount, currency, or period creates a new Razorpay plan ID automatically.
                </p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Benefits (one per line)</label>
              <textarea
                rows={3}
                value={form.benefits}
                onChange={(e) => setForm({ ...form, benefits: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-espresso text-white text-xs font-semibold cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Plan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
