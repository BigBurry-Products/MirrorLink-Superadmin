import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { tenantContact } from '../components/tenantContact'
import { listAllScreens } from '../api/superadminApi'

const pageSize = 20
const button = 'rounded-lg border border-line px-3 py-2 text-xs font-medium disabled:opacity-50'

function Contact({ screen, onClose }) {
  const { email, phone, emailHref, phoneHref } = tenantContact(screen.tenant_email, screen.tenant_phone)
  return (
    <div className="space-y-1 break-words">
      {screen.tenant_id ? (
        <Link className="block font-medium text-ink hover:underline"
          to={`/tenants/${encodeURIComponent(screen.tenant_id)}`} onClick={onClose}>{screen.tenant_name}</Link>
      ) : <strong>{screen.tenant_name}</strong>}
      {emailHref && <a className="block text-xs underline" href={emailHref}>{email}</a>}
      {phoneHref && <a className="block text-xs underline" href={phoneHref}>{phone}</a>}
      {!emailHref && !phoneHref && <span className="block text-xs text-muted">No contact details on file</span>}
    </div>
  )
}

function lastSeen(value) {
  const milliseconds = Number(value) * 1000
  return Number.isFinite(milliseconds) && milliseconds > 0
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(milliseconds)
    : 'No heartbeat recorded'
}

export default function ScreenPresenceDetails({ onClose }) {
  const dialog = useRef(null)
  const [status, setStatus] = useState('online')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const loading = !result && !error

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => { if (element.open) element.close() }
  }, [])

  useEffect(() => {
    let current = true
    listAllScreens({ status_filter: status, presence_only: true, page, limit: pageSize })
      .then(data => {
        if (!current) return
        const lastPage = Math.max(1, Math.ceil(data.total / pageSize))
        if (page > lastPage) setPage(lastPage)
        else setResult(data)
      })
      .catch(err => { if (current) setError(err.message) })
    return () => { current = false }
  }, [status, page, revision])

  const reset = () => {
    setResult(null)
    setError('')
  }

  return (
    <dialog ref={dialog} aria-labelledby="screen-presence-title"
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-3xl overflow-auto rounded-lg bg-surface p-5 text-ink  backdrop:bg-black/50"
      onCancel={event => { event.preventDefault(); onClose() }}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="screen-presence-title" className="text-lg font-medium">Enabled Screen Details</h2>
          <p className="text-xs text-muted">Live means the viewer sent a heartbeat in the last 35 seconds.</p>
        </div>
        <button type="button" className={button} onClick={onClose}>Close</button>
      </header>
      <div role="group" aria-label="Screen status" className="my-4 flex flex-wrap gap-2">
        {[['online', 'Live'], ['offline', 'Offline']].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value}
            className={`${button} aria-pressed:bg-accent aria-pressed:text-white`}
            onClick={() => {
              if (status === value) return
              reset()
              setStatus(value)
              setPage(1)
            }}>{label}</button>
        ))}
        <button type="button" className={button} disabled={loading}
          onClick={() => { reset(); setRevision(current => current + 1) }}>Refresh</button>
      </div>
      {loading && <p role="status" className="py-4 text-sm text-muted">Loading screens…</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {result && (
        <>
          <p className="mb-2 text-xs text-muted">{result.total} {status === 'online' ? 'live' : 'offline'} enabled screens</p>
          {result.data.length ? (
            <div className="min-w-0">
              <div className="record-grid">
                  {result.data.map(screen => (
                    <article key={screen._id} className="record-card">
                  <div className="record-title"><Link to={`/screens/${encodeURIComponent(screen._id)}`} onClick={onClose}
                          className="block font-medium text-ink underline">{screen.mirror_name || 'Unnamed screen'}</Link>
                        <span className="text-xs text-muted">{screen.site_name}</span></div>
                  <div className="record-field record-wide"><span className="record-label">Account contact</span><div><Contact screen={screen} onClose={onClose} /></div></div>
                  <div className="record-field"><span className="record-label">Last seen</span><div>{lastSeen(screen.last_viewer_seen_at)}</div></div>
                </article>
                  ))}
                </div>
            </div>
          ) : <p className="py-4 text-sm text-muted">No screens in this group.</p>}
          {result.total > pageSize && (
            <nav aria-label="Screen details pages" className="mt-3 flex items-center justify-between gap-3">
              <button type="button" className={button} disabled={page === 1}
                onClick={() => { reset(); setPage(page - 1) }}>Previous</button>
              <span className="text-xs">Page {page} of {Math.ceil(result.total / pageSize)}</span>
              <button type="button" className={button} disabled={page * pageSize >= result.total}
                onClick={() => { reset(); setPage(page + 1) }}>Next</button>
            </nav>
          )}
        </>
      )}
    </dialog>
  )
}
