import React, { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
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
  { to: '/freestreamer', label: 'FreeStreamer', icon: Radio },
  { to: '/enquiries', label: 'Enquiries', icon: Inbox },
  { to: '/contents', label: 'Contents', icon: FolderKanban },
  { to: '/plans', label: 'Plans', icon: CreditCard },
  { to: '/subscriptions', label: 'Subscriptions', icon: Activity },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const admin = getStoredAdmin()

  const handleLogout = () => {
    clearSession()
    navigate('/login')
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-espresso text-white w-64">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="text-base font-bold">ScreenPilot</div>
          <div className="text-[11px] text-amber-200/80 uppercase font-semibold">Superadmin</div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white focus-visible:outline-white"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-espresso font-semibold'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-white/10 space-y-3">
        <div className="text-xs">
          <div className="font-semibold text-white truncate">{admin?.name || 'Superadmin'}</div>
          <div className="text-white/60 truncate">{admin?.email || ''}</div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh flex bg-cream/60">
      <aside className="hidden lg:block shrink-0 h-dvh sticky top-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <div className="relative z-10 h-dvh">{sidebarContent}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            aria-expanded={mobileOpen}
            className="p-1.5 rounded-lg border border-neutral-200 text-neutral-700"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <span className="font-bold text-sm text-espresso">ScreenPilot Superadmin</span>
          <div className="size-8" aria-hidden="true" />
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
