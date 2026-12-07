import React, { useEffect, useState } from 'react'
import { updateTenantSubscription } from '../api/superadminApi'
import { formatCurrency } from './StatusBadge'

export default function UpdateSubscriptionModal({
  open,
  tenantId,
  tenantName,
  currentPlanId,
  currentStatus,
  plans = [],
  onClose,
  onSaved,
}) {
  const [planId, setPlanId] = useState('')
  const [status, setStatus] = useState('active')
  const [durationDays, setDurationDays] = useState(30)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setPlanId(currentPlanId || plans[0]?.plan_id || '')
    setStatus(currentStatus === 'cancelled' || currentStatus === 'expired' ? currentStatus : 'active')
    setDurationDays(30)
    setError('')
  }, [open, currentPlanId, currentStatus, plans])

  if (!open) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await updateTenantSubscription({
        tenant_id: tenantId,
        plan_id: planId,
        status,
        duration_days: Number(durationDays) || 30,
      })
      if (onSaved) await onSaved()
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to update subscription.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-espresso">Update Tenant Subscription</h2>
          {tenantName && <p className="text-xs text-neutral-500 mt-0.5">{tenantName}</p>}
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{error}</div>
        )}

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Subscription Plan</label>
          <select
            required
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white outline-none focus:border-espresso"
          >
            {plans.map((p) => (
              <option key={p.plan_id} value={p.plan_id}>
                {p.name} ({formatCurrency(p.amount, p.currency || 'INR')})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm bg-white outline-none focus:border-espresso"
          >
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1">Cycle Duration (days)</label>
          <input
            type="number"
            min={1}
            max={3650}
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-neutral-300 text-sm outline-none focus:border-espresso"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold cursor-pointer hover:bg-neutral-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !planId}
            className="px-4 py-2 rounded-xl bg-espresso hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Update Plan'}
          </button>
        </div>
      </form>
    </div>
  )
}
