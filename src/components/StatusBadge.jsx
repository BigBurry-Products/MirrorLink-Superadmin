import React from 'react'

const STYLES = {
  active: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/70',
  online: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/70',
  inactive: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  offline: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  free: 'bg-amber-950/60 text-amber-300 border-amber-800/70',
  cancelled: 'bg-rose-950/70 text-rose-300 border-rose-800/70',
  expired: 'bg-rose-950/70 text-rose-300 border-rose-800/70',
  halted: 'bg-orange-950/70 text-orange-300 border-orange-800/70',
}

export default function StatusBadge({ status, label }) {
  const key = String(status || 'inactive').toLowerCase()
  const cls = STYLES[key] || 'bg-zinc-800 text-zinc-300 border-zinc-700'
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
