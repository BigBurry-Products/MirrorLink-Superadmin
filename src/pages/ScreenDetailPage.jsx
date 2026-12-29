import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getScreenDetails } from '../api/superadminApi'
import StatusBadge, { formatDate } from '../components/StatusBadge'
import TenantContactDetails from '../components/TenantContactDetails'

export default function ScreenDetailPage() {
  const { id } = useParams()
  const [response, setResponse] = useState(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let current = true
    getScreenDetails(id)
      .then(data => { if (current) setResponse({ id, revision, data }) })
      .catch(error => { if (current) setResponse({ id, revision, error: error.message }) })
    return () => { current = false }
  }, [id, revision])

  const result = response?.id === id ? response : null
  const screen = result?.data?.screen
  const tenant = result?.data?.tenant
  const playback = result?.data?.playback
  const refreshing = result?.revision !== revision

  return (
    <div className="space-y-4">
      <Link to="/screens" className="text-sm font-medium text-ink underline">Back to Screens</Link>
      {!result && <p role="status" className="py-8 text-sm text-muted">Loading screen details…</p>}
      {result?.error && <p role="alert" className="rounded-lg bg-dangerpanel p-4 text-sm text-danger">{result.error}</p>}
      {screen && (
        <>
          <section className="rounded-lg border border-line bg-surface p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-xl font-medium text-ink">{screen.mirror_name || 'Unnamed Screen'}</h1>
              <StatusBadge status={screen.is_online ? 'online' : 'offline'} />
              <StatusBadge status={screen.is_active ? 'active' : 'inactive'} />
            </div>
            {screen.mirror_description && <p className="mt-2 text-sm text-muted">{screen.mirror_description}</p>}
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div><dt className="text-xs text-muted">Screen type</dt><dd>{screen.screen_type === 'token' ? 'Token screen' : 'Broadcaster'}</dd></div>
              <div><dt className="text-xs text-muted">Site</dt><dd>{screen.site_name}</dd></div>
              <div><dt className="text-xs text-muted">Resolution</dt><dd>{screen.mirror_width && screen.mirror_height ? `${screen.mirror_width} × ${screen.mirror_height}` : '—'}</dd></div>
              <div><dt className="text-xs text-muted">Last seen</dt><dd>{formatDate(screen.last_viewer_seen_at)}</dd></div>
            </dl>
          </section>
          <section className="rounded-lg border border-line bg-surface p-5">
            <h2 className="text-sm font-medium text-ink">Tenant Account</h2>
            {tenant
              ? <Link to={`/tenants/${encodeURIComponent(tenant._id)}`} className="mt-2 inline-block text-sm text-ink underline">{tenant.name}</Link>
              : <p className="mt-2 text-sm text-muted">No tenant account found for this screen.</p>}
          </section>
          {tenant && <TenantContactDetails email={tenant.email} phone={tenant.phone} />}
          {playback && (
            <section className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-medium text-ink">Current Screen Content</h2>
                <button type="button" className="text-sm font-medium text-ink underline disabled:opacity-50"
                  disabled={refreshing} onClick={() => setRevision(value => value + 1)}>
                  {refreshing ? 'Refreshing…' : 'Refresh'}
                </button>
              </div>
              <div className="mt-3 text-sm" aria-live="polite">
                {playback.state === 'token' ? (
                  <p><strong>Token {playback.number ?? '—'}</strong>{playback.template && ` · ${playback.template}`}</p>
                ) : playback.content ? (
                  <>
                    <p className="break-words font-medium">{playback.content.title}</p>
                    <p className="text-muted">
                      {playback.state === 'paused' ? 'Broadcast paused' : 'At the live broadcast edge'}
                      {playback.content.format && ` · ${playback.content.format}`}
                    </p>
                  </>
                ) : (
                  <p className="text-muted">{{
                    offline: 'Screen is offline.',
                    empty: 'The current timeslot has no broadcast content.',
                    preparing: 'The live broadcast is preparing.',
                    error: 'The broadcast reported an error.',
                  }[playback.state] || 'Current broadcast content is unavailable.'}</p>
                )}
                <p className="mt-2 text-xs text-muted">Checked {formatDate(playback.checked_at)}</p>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
