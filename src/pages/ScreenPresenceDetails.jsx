import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { tenantContact } from '../components/tenantContact'
import { listAllScreens } from '../api/superadminApi'

const pageSize = 20
const button = 'rounded-lg border border-neutral-200 px-3 py-2 text-xs font-semibold disabled:opacity-50'

function Contact({ screen, onClose }) {
  const { email, phone, emailHref, phoneHref } = tenantContact(screen.tenant_email, screen.tenant_phone)
  return (
    <div className="space-y-1 break-words">
      {screen.tenant_id ? (
        <Link className="block font-semibold text-espresso hover:underline"
          to={`/tenants/${encodeURIComponent(screen.tenant_id)}`} onClick={onClose}>{screen.tenant_name}</Link>
      ) : <strong>{screen.tenant_name}</strong>}
      {emailHref && <a className="block text-xs underline" href={emailHref}>{email}</a>}
      {phoneHref && <a className="block text-xs underline" href={phoneHref}>{phone}</a>}
      {!emailHref && !phoneHref && <span className="block text-xs text-neutral-500">No contact details on file</span>}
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
      className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-3xl overflow-auto rounded-2xl bg-white p-5 text-neutral-900 shadow-xl backdrop:bg-black/50"
      onCancel={event => { event.preventDefault(); onClose() }}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="screen-presence-title" className="text-lg font-bold">Enabled Screen Details</h2>
          <p className="text-xs text-neutral-600">Live means the viewer sent a heartbeat in the last 35 seconds.</p>
        </div>
        <button type="button" className={button} onClick={onClose}>Close</button>
      </header>
      <div role="group" aria-label="Screen status" className="my-4 flex flex-wrap gap-2">
        {[['online', 'Live'], ['offline', 'Offline']].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value}
            className={`${button} aria-pressed:bg-espresso aria-pressed:text-white`}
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
      {loading && <p role="status" className="py-4 text-sm text-neutral-500">Loading screens…</p>}
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      {result && (
        <>
          <p className="mb-2 text-xs text-neutral-600">{result.total} {status === 'online' ? 'live' : 'offline'} enabled screens</p>
          {result.data.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-neutral-200 text-xs text-neutral-600">
                  <tr><th className="py-2 pr-3">Screen and site</th><th className="py-2 pr-3">Account contact</th><th className="py-2">Last seen</th></tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {result.data.map(screen => (
                    <tr key={screen._id} className="align-top">
                      <td className="py-3 pr-3">
                        <Link to={`/screens/${encodeURIComponent(screen._id)}`} onClick={onClose}
                          className="block font-semibold text-espresso underline">{screen.mirror_name || 'Unnamed screen'}</Link>
                        <span className="text-xs text-neutral-600">{screen.site_name}</span>
                      </td>
                      <td className="py-3 pr-3"><Contact screen={screen} onClose={onClose} /></td>
                      <td className="py-3 text-xs text-neutral-600">{lastSeen(screen.last_viewer_seen_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="py-4 text-sm text-neutral-500">No screens in this group.</p>}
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
