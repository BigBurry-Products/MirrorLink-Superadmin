import React, { useCallback, useEffect, useState } from 'react'
import { superadminRequest } from '../api/superadminApi'

const VIEWER_URL = import.meta.env.VITE_VIEWER_URL || 'https://screen.bigburry.com/'
const button = 'rounded-lg border border-espresso/20 px-3 py-2 text-sm font-semibold disabled:opacity-40'

export default function FreeStreamerPage() {
  const [data, setData] = useState(null)
  const [drafts, setDrafts] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setData(await superadminRequest('ListFreeStreamer'))
  }, [])

  useEffect(() => {
    refresh().catch(err => setError(err.message))
  }, [refresh])

  const publishing = data?.channels.some(channel =>
    ['queued', 'preparing'].includes(channel.update.state) || channel.update.delivery === 'switching'
  )
  useEffect(() => {
    if (!publishing || busy) return
    const timer = setInterval(() => refresh().catch(err => setError(err.message)), 4000)
    return () => clearInterval(timer)
  }, [busy, publishing, refresh])

  async function run(service, payload, clearDraft) {
    setBusy(true)
    setError('')
    try {
      await superadminRequest(service, payload)
      if (clearDraft) {
        setDrafts(current => {
          const next = { ...current }
          delete next[clearDraft]
          return next
        })
      }
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function upload(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    const body = new FormData()
    body.set('file', file)
    run('UploadFreeStreamerMedia', body)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-espresso text-balance">FreeStreamer</h1>
          <p className="text-sm text-espresso/70 text-pretty">Manage public channels and their background playlists.</p>
        </div>
        <button type="button" className={button} disabled={busy} onClick={() => refresh().catch(err => setError(err.message))}>
          Refresh status
        </button>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {data && data.channels.length < 3 && (
        <button className={button} disabled={busy} onClick={() => run('InitializeFreeStreamer')}>
          Set up category screens
        </button>
      )}
      {data && data.channels.length > 0 && (
        <label className="block rounded-xl border border-espresso/10 bg-white p-4 text-sm">
          <span className="block font-semibold">Upload FreeStreamer media</span>
          <span className="mb-2 block text-espresso/70">MP4, JPEG, or PNG up to 50 MiB</span>
          <input type="file" accept=".mp4,.jpg,.jpeg,.png" disabled={busy} onChange={upload} />
        </label>
      )}
      {data?.channels.map(channel => {
        const { slug, name, active, update, stream } = channel
        const playlist = drafts[slug] || channel.playlist
        const setPlaylist = items => setDrafts(current => ({ ...current, [slug]: items }))
        const url = new URL(VIEWER_URL)
        url.searchParams.set('freestreamer', slug)
        const embed = `<iframe src="${url.href.replaceAll('&', '&amp;')}" title="${name} live background" allow="autoplay" tabindex="-1" style="width:100%;height:100%;border:0;pointer-events:none"></iframe>`
        const queued = ['queued', 'preparing'].includes(update.state)
        const status = queued ? update.state : (active ? (stream.available ? 'Live' : stream.state) : 'Offline')
        function move(index, offset) {
          const next = [...playlist]
          const target = index + offset
          next[index] = playlist[target]
          next[target] = playlist[index]
          setPlaylist(next)
        }

        return (
          <section key={slug} className="space-y-4 rounded-xl border border-espresso/10 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-espresso">{name}</h2>
                <p className="text-sm capitalize text-espresso/70" role="status">{status}</p>
              </div>
              <button className={button} disabled={busy} onClick={() => run('SetFreeStreamerActive', { slug, active: !active })}>
                {active ? 'Take offline' : 'Enable public playback'}
              </button>
            </div>
            {update.error && <p className="text-sm text-red-800">{update.error}</p>}
            <ol className="space-y-2">
              {playlist.map((id, index) => (
                <li key={`${index}-${id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-cream/60 p-2 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium">{data.media.find(item => item.id === id)?.title || 'Unavailable media'}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button type="button" className={button} aria-label={`Move item ${index + 1} up`} disabled={busy || index === 0} onClick={() => move(index, -1)}>↑</button>
                    <button type="button" className={button} aria-label={`Move item ${index + 1} down`} disabled={busy || index === playlist.length - 1} onClick={() => move(index, 1)}>↓</button>
                    <button type="button" className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40" disabled={busy} onClick={() => setPlaylist(playlist.filter((_, i) => i !== index))}>Remove</button>
                  </div>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center gap-2">
              <select aria-label={`Add media to ${name}`} className="max-w-full rounded-lg border p-2 text-sm" value="" disabled={busy || playlist.length >= 100} onChange={event => setPlaylist([...playlist, event.target.value])}>
                <option value="" disabled>Add media to playlist</option>
                {data.media.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
              {playlist.length > 0 && (
                <button type="button" className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40" disabled={busy} onClick={() => setPlaylist([])}>
                  Clear playlist
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={button} disabled={busy || !drafts[slug]} onClick={() => run('SaveFreeStreamerDraft', { slug, playlist }, slug)}>Save draft</button>
              <button type="button" className={`${button} bg-espresso text-white`} disabled={busy || queued || !playlist.length} onClick={() => run('PublishFreeStreamer', { slug, playlist }, slug)}>Publish playlist</button>
              <a className={button} href={url.href} target="_blank" rel="noreferrer">Open public viewer</a>
            </div>
            <label className="block text-sm font-semibold">
              Website embed
              <textarea readOnly value={embed} onFocus={event => event.target.select()} rows={2} className="mt-1 block w-full rounded-lg border p-2 font-mono text-xs font-normal" />
            </label>
          </section>
        )
      })}
    </div>
  )
}
