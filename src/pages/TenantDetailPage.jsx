import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Monitor, FolderKanban, MapPin, UtensilsCrossed } from 'lucide-react'
import {
  getTenantDetails,
  listPlans,
  toggleScreenStatus,
} from '../api/superadminApi'
import StatusBadge, { formatCurrency, formatDate, isVideoContent } from '../components/StatusBadge'
import TenantContactDetails from '../components/TenantContactDetails'
import UpdateSubscriptionModal from '../components/UpdateSubscriptionModal'

export default function TenantDetailPage() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [plans, setPlans] = useState([])
  const [tab, setTab] = useState('screens')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [subModalOpen, setSubModalOpen] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [detailRes, plansRes] = await Promise.all([getTenantDetails(id), listPlans()])
      setData(detailRes)
      setPlans(plansRes.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [id])

  const handleToggleScreen = async (screen) => {
    try {
      await toggleScreenStatus(screen._id, !screen.is_active)
      await load()
    } catch (err) {
      alert(err.message)
    }
  }

  if (loading) {
    return <div className="py-12 text-center text-sm text-muted">Loading tenant details...</div>
  }

  if (error || !data?.tenant) {
    return (
      <div className="space-y-4">
        <Link to="/tenants" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Tenants
        </Link>
        <div className="p-4 rounded-lg bg-dangerpanel border border-dangerline text-danger text-sm">{error || 'Tenant not found.'}</div>
      </div>
    )
  }

  const { tenant, sites = [], screens = [], contents = [], menus = [] } = data
  const sub = tenant.subscription || {}

  return (
    <div className="space-y-6">
      <Link to="/tenants" className="inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Tenants
      </Link>

      <div className="bg-surface rounded-lg border border-line p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-medium text-ink">{tenant.full_name || tenant.username}</h1>
            <StatusBadge status={tenant.subscription_status} />
          </div>
          <p className="mt-1 text-sm text-muted">ID: <span className="font-mono text-xs">{tenant._id}</span></p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-muted">Current Plan</div>
            <div className="text-sm font-medium text-ink">
              {tenant.plan?.name} ({formatCurrency(tenant.plan?.amount || 0, tenant.plan?.currency || 'INR')})
            </div>
            {sub.current_end && (
              <div className="text-[11px] text-muted">Cycle ends {formatDate(sub.current_end)}</div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSubModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-accent hover:bg-accenthover text-white text-xs font-medium cursor-pointer"
          >
            Manage Plan
          </button>
        </div>
      </div>

      <TenantContactDetails email={tenant.email || tenant.username} phone={tenant.phone} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-line">
        {[
          ['screens', `Screens (${screens.length})`, Monitor],
          ['sites', `Sites (${sites.length})`, MapPin],
          ['contents', `Contents (${contents.length})`, FolderKanban],
          ['menus', `Menus (${menus.length})`, UtensilsCrossed],
        ].map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`inline-flex justify-center items-center gap-2 px-2 py-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              tab === key
                ? 'border-control text-ink'
                : 'border-transparent text-muted hover:text-ink'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'screens' && (
        <div className="min-w-0">
          <div className="record-grid">
              {screens.length === 0 ? (
                <p className="record-empty" role="status">No screens.</p>
              ) : screens.map((s) => (
                <article key={s._id} className="record-card">
                  <div className="record-title"><Link to={`/screens/${encodeURIComponent(s._id)}`} className="block font-medium text-ink underline">
                      {s.mirror_name || 'Unnamed Screen'}
                    </Link>
                    <div className="text-[11px] text-muted font-mono">{s._id}</div></div>
                  <div className="record-field"><span className="record-label">Site</span><div>{s.site_name}</div></div>
                  <div className="record-field"><span className="record-label">Resolution</span><div>{s.mirror_width || 1920}×{s.mirror_height || 1080}</div></div>
                  <div className="record-field"><span className="record-label">Online</span><div><StatusBadge status={s.is_online ? 'online' : 'offline'} /></div></div>
                  <div className="record-field"><span className="record-label">Status</span><div><StatusBadge status={s.is_active ? 'active' : 'inactive'} /></div></div>
                  <div className="record-actions"><button
                      type="button"
                      onClick={() => handleToggleScreen(s)}
                      className="px-3 py-1 rounded-lg border border-line hover:bg-raised text-xs font-medium cursor-pointer"
                    >
                      {s.is_active ? 'Disable' : 'Enable'}
                    </button></div>
                </article>
              ))}
            </div>
        </div>
      )}

      {tab === 'sites' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sites.length === 0 ? (
            <div className="col-span-full py-8 text-center text-muted text-sm">No sites.</div>
          ) : sites.map((site) => (
            <div key={site._id} className="bg-surface rounded-lg border border-line p-4">
              <div className="font-medium text-ink">{site.site_name}</div>
              <div className="text-xs text-muted mt-1">{site.site_description || 'No description'}</div>
              <div className="text-[11px] font-mono text-muted mt-2">{site._id}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'contents' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {contents.length === 0 ? (
            <div className="col-span-full py-8 text-center text-muted text-sm">No contents.</div>
          ) : contents.map((item) => {
            const vid = isVideoContent(item)
            return (
              <div key={item._id} className="bg-surface rounded-lg border border-line overflow-hidden">
                <div className="aspect-video bg-media relative">
                  <img
                    src={item.thumbnail_url || item.preview_url || item.content_url}
                    alt={item.content_title}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  {vid && (
                    <span className="absolute inset-0 bg-black/25 flex items-center justify-center text-white text-xs font-medium">▶</span>
                  )}
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono uppercase">
                    {item.content_format || 'media'}
                  </span>
                </div>
                <div className="p-2.5">
                  <div className="text-xs font-medium text-ink truncate">{item.content_title || 'Untitled'}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'menus' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {menus.length === 0 ? (
            <div className="col-span-full py-8 text-center text-muted text-sm">No menus.</div>
          ) : menus.map((menu) => (
            <div key={menu._id} className="bg-surface rounded-lg border border-line overflow-hidden">
              <div className="aspect-video bg-raised">
                <img src={menu.thumbnail_url || menu.content_url} alt={menu.content_title} className="w-full h-full object-cover" />
              </div>
              <div className="p-2.5 text-xs font-medium text-ink truncate">{menu.content_title}</div>
            </div>
          ))}
        </div>
      )}

      <UpdateSubscriptionModal
        open={subModalOpen}
        tenantId={id}
        tenantName={tenant.full_name || tenant.username || tenant.email}
        currentPlanId={tenant.plan?.plan_id}
        currentStatus={tenant.subscription_status}
        plans={plans}
        onClose={() => setSubModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
