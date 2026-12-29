import React, { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Monitor,
  FolderKanban,
  CreditCard,
  Activity,
  Radio,
  Inbox,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { clearSession, getStoredAdmin } from '../api/superadminApi'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/tenants', label: 'Tenants', icon: Users },
  { to: '/screens', label: 'Screens', icon: Monitor },
  { to: '/contents', label: 'Contents', icon: FolderKanban },
  { to: '/freestreamer', label: 'FreeStreamer', icon: Radio },
  { to: '/enquiries', label: 'Enquiries', icon: Inbox },
]

const BILLING_ITEMS = [
  { to: '/plans', label: 'Plans', icon: CreditCard },
  { to: '/subscriptions', label: 'Subscriptions', icon: Activity },
]

const PAGE_TITLES = {
  '/': 'Overview',
  '/tenants': 'Tenants',
  '/screens': 'Screens',
  '/contents': 'Contents',
  '/freestreamer': 'FreeStreamer',
  '/enquiries': 'Enquiries',
  '/plans': 'Plans',
  '/subscriptions': 'Subscriptions',
}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const admin = getStoredAdmin()

  const baseRoute = `/${pathname.split('/')[1] || ''}`
  const pageTitle = PAGE_TITLES[baseRoute] || 'Details'
  const adminName = admin?.name || 'Superadmin'
  const initials = adminName.trim().split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'SA'

  const handleLogout = () => {
    clearSession()
    navigate('/login')
  }

  const renderLinks = (items) => items.map(({ to, label, icon: Icon, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={() => setMobileOpen(false)}
      className={({ isActive }) =>
        `flex items-center gap-2.5 min-h-[42px] px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
          isActive
            ? 'bg-[#1b314b] text-white border border-[#335275]'
            : 'text-white hover:bg-[#1b314b] hover:text-white'
        }`
      }
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  ))

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0d1b2a] text-white w-80 border-r border-[#243e5c]">
      <div className="px-4 pt-3.5 pb-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-[#1b314b] text-white border border-[#335275] flex items-center justify-center text-xs font-bold shrink-0">
            SP
          </div>
          <div>
            <div className="text-sm font-bold text-white leading-tight">ScreenPilot</div>
            <div className="text-[11px] text-white">Superadmin</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden size-9 inline-grid place-items-center rounded-md border border-[#243e5c] text-white hover:bg-[#1b314b]"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 px-2.5 py-3.5 space-y-1 overflow-y-auto" aria-label="Control panel">
        {renderLinks(NAV_ITEMS)}
      </nav>

      <div className="mt-auto">
        <nav className="px-2.5 py-3 space-y-1 border-t border-[#243e5c]" aria-label="Billing and plans">
          {renderLinks(BILLING_ITEMS)}
        </nav>

        <div className="px-4 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[#243e5c] space-y-2.5">
          <div className="flex items-center gap-2.5">
            <span className="size-8 rounded-full bg-[#1b314b] text-white flex items-center justify-center text-xs font-semibold shrink-0" aria-hidden="true">
              {initials}
            </span>
            <div className="min-w-0 text-xs">
              <div className="font-medium text-white truncate">{adminName}</div>
              <div className="text-white truncate">{admin?.email || 'Operations'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[36px] flex items-center justify-center gap-2 px-3 py-1.5 rounded border border-[#243e5c] bg-[#132438] hover:bg-[#1b314b] text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh flex bg-[#faf8f4] text-neutral-900">
      <aside className="hidden lg:block shrink-0 h-dvh sticky top-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="relative z-10 h-dvh">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 bg-[#faf8f4] text-neutral-900">
        <header className="lg:hidden h-14 bg-[#faf8f4] border-b border-neutral-200 px-4 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            className="size-10 inline-grid place-items-center rounded-md border border-neutral-200 bg-white text-neutral-900 hover:bg-neutral-100"
          >
            <Menu className="size-4" aria-hidden="true" />
          </button>
          <span className="text-sm font-semibold text-neutral-900">{pageTitle}</span>
          <div className="size-10" aria-hidden="true" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto bg-[#faf8f4] text-neutral-900">
          <Outlet />
        </main>

        <footer className="border-t border-neutral-200 bg-[#faf8f4] px-6 py-4 text-[11px] text-neutral-500 flex flex-wrap items-center justify-between gap-3">
          <span>ScreenPilot · Operations &amp; Superadmin Console</span>
          <span>Control panel</span>
        </footer>
      </div>
    </div>
  )
}
