import React, { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { deletePlan, listPlans, savePlan } from '../api/superadminApi'
import { formatCurrency } from '../components/StatusBadge'

const EMPTY_FORM = {
  _id: '',
  plan_id: '',
  name: '',
  amount: 0,
  currency: 'INR',
  period: 'monthly',
  razorpay_plan_id: '',
  sites: 1,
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

  useEffect(() => {
    if (!modalOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setModalOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modalOpen])

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (plan) => {
    setForm({
      _id: plan._id || '',
      plan_id: plan.plan_id || '',
      name: plan.name || '',
      amount: plan.amount ?? 0,
      currency: plan.currency || 'INR',
      period: plan.period || 'monthly',
      razorpay_plan_id: plan.razorpay_plan_id || '',
      sites: plan.sites ?? '',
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
    setError('')
    try {
      const res = await savePlan(form)
      setModalOpen(false)
      load()
      if (res.warning) setError(res.warning)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete plan "${plan.name}"?`)) return
    setError('')
    try {
      const res = await deletePlan(plan.plan_id || plan._id)
      load()
      if (res.warning) setError(res.warning)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-espresso/10 px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-espresso text-balance">Subscription Plans</h1>
          <p className="text-sm text-neutral-600 mt-0.5 text-pretty">Manage pricing tiers, limits, and active subscriber counts.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-espresso hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="size-4" aria-hidden="true" /> New Plan
        </button>
      </div>

      {error && <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>}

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
                  <span className="px-2.5 py-1 rounded-full bg-cream text-espresso text-xs font-bold tabular-nums">
                    {p.subscribers_count || 0} tenants
                  </span>
                </div>
                <div className="mt-3 text-2xl font-bold text-neutral-900 tabular-nums">
                  {formatCurrency(p.amount, p.currency || 'INR')}
                  <span className="text-xs font-normal text-neutral-500"> / {p.period || 'monthly'}</span>
                </div>
                <p className="text-xs text-neutral-600 mt-2 text-pretty">{p.description}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs bg-neutral-50 rounded-xl p-3 border border-neutral-100 tabular-nums">
                  <div>Sites: <strong>{p.sites ?? 'Unlimited'}</strong></div>
                  <div>Total screens: <strong>{p.max_mirrors ?? 'Unlimited'}</strong></div>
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
                  <Pencil className="size-3.5" aria-hidden="true" /> Edit
                </button>
                {!p.is_builtin_default && (
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-modal-title"
        >
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 my-8">
            <h2 id="plan-modal-title" className="text-lg font-bold text-espresso text-balance">{form.plan_id ? 'Edit Subscription Plan' : 'Create Subscription Plan'}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label htmlFor="plan-name" className="block text-xs font-semibold text-neutral-700 mb-1">Display Name</label>
                <input
                  id="plan-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="ScreenPilot Pro"
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="plan-amount" className="block text-xs font-semibold text-neutral-700 mb-1">Amount</label>
                <input
                  id="plan-amount"
                  type="number"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="plan-currency" className="block text-xs font-semibold text-neutral-700 mb-1">Currency</label>
                <input
                  id="plan-currency"
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="plan-sites" className="block text-xs font-semibold text-neutral-700 mb-1">Total sites (blank = unlimited)</label>
                <input
                  id="plan-sites"
                  type="number" min="0" step="1"
                  value={form.sites}
                  onChange={(e) => setForm({ ...form, sites: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="plan-mirrors" className="block text-xs font-semibold text-neutral-700 mb-1">Total screens (blank = unlimited)</label>
                <input
                  id="plan-mirrors"
                  type="number" min="0" step="1"
                  value={form.max_mirrors}
                  onChange={(e) => setForm({ ...form, max_mirrors: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm tabular-nums"
                />
              </div>
            </div>
            <p className="text-xs text-neutral-600 text-pretty">Site and screen limits apply across the account. Multiple screens can be assigned to a site within the total screen allowance.</p>
            <div>
              <label htmlFor="plan-desc" className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
              <input
                id="plan-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="plan-benefits" className="block text-xs font-semibold text-neutral-700 mb-1">Benefits (one per line)</label>
              <textarea
                id="plan-benefits"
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
