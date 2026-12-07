import React from 'react'

const STYLES = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  online: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  inactive: 'bg-neutral-100 text-neutral-600 border-neutral-200',
  offline: 'bg-neutral-100 text-neutral-500 border-neutral-200',
  free: 'bg-amber-50 text-amber-800 border-amber-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  expired: 'bg-rose-50 text-rose-700 border-rose-200',
  halted: 'bg-orange-50 text-orange-700 border-orange-200',
}

export default function StatusBadge({ status, label }) {
  const key = String(status || 'inactive').toLowerCase()
  const cls = STYLES[key] || 'bg-neutral-100 text-neutral-700 border-neutral-200'
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${cls}`}>
      {label || status || 'unknown'}
    </span>
  )
}

export function formatDate(unixOrIso) {
  if (!unixOrIso) return '—'
  const num = Number(unixOrIso)
  const date = Number.isFinite(num) && num > 0
    ? new Date(num > 1e12 ? num : num * 1000)
    : new Date(unixOrIso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function formatCurrency(amount, currency = 'INR') {
  const num = Number(amount || 0)
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(num)
  } catch {
    return `${currency} ${num.toFixed(2)}`
  }
}

export function isVideoContent(item) {
  const fmt = String(item?.content_format || '').toLowerCase()
  return ['mp4', 'mov', 'webm', 'm4v', 'avi', 'mkv', 'ogg', 'ogv'].includes(fmt) || fmt.includes('video')
}
