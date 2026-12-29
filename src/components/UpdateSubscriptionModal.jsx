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
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, currentPlanId, currentStatus, plans, onClose])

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
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-subscription-title"
    >
      <form onSubmit={handleSubmit} className="bg-surface rounded-lg max-w-md w-full p-4 sm:p-6 space-y-4 my-auto max-h-full overflow-y-auto ">
        <div>
          <h2 id="update-subscription-title" className="text-lg font-medium text-ink text-balance">Update Tenant Subscription</h2>
          {tenantName && <p className="text-xs text-muted mt-0.5 text-pretty">{tenantName}</p>}
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-lg bg-dangerpanel border border-dangerline text-danger text-xs">{error}</div>
        )}

        <div>
          <label htmlFor="sub-plan-select" className="block text-xs font-medium text-ink mb-1">Subscription Plan</label>
          <select
            id="sub-plan-select"
            required
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-control text-sm bg-surface outline-none focus:border-control"
          >
            {plans.map((p) => (
              <option key={p.plan_id} value={p.plan_id}>
                {p.name} ({formatCurrency(p.amount, p.currency || 'INR')})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sub-status-select" className="block text-xs font-medium text-ink mb-1">Status</label>
          <select
            id="sub-status-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-control text-sm bg-surface outline-none focus:border-control"
          >
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        <div>
          <label htmlFor="sub-duration-input" className="block text-xs font-medium text-ink mb-1">Cycle Duration (days)</label>
          <input
            id="sub-duration-input"
            type="number"
            min={1}
            max={3650}
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-control text-sm tabular-nums outline-none focus:border-control"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-line text-xs font-medium cursor-pointer hover:bg-raised"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !planId}
            className="px-4 py-2 rounded-lg bg-accent hover:bg-accenthover text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Update Plan'}
          </button>
        </div>
      </form>
    </div>
  )
}
