import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Trash2 } from 'lucide-react'
import { deleteContentAsSuperadmin, listAllContents } from '../api/superadminApi'
import { isVideoContent } from '../components/StatusBadge'

const pageSize = 6

function contentKey(item) {
  return `${item.is_menu ? 'menu' : 'media'}:${item._id}`
}

export default function ContentsPage() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [formatFilter, setFormatFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [loadedPage, setLoadedPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [revision, setRevision] = useState(0)
  const nextPageMarker = useRef(null)
  const canLoadMore = !loading && !error && loadedPage === page && loadedPage * pageSize < total

  useEffect(() => {
    let current = true
    setLoading(true)
    setError('')
    listAllContents({ search, format_filter: formatFilter, page, limit: pageSize })
      .then((res) => {
        if (!current) return
        const batch = res.data || []
        setTotal(res.total || 0)
        setItems(previous => {
          if (page === 1) return batch
          const seen = new Set(previous.map(contentKey))
          return [...previous, ...batch.filter(item => !seen.has(contentKey(item)))]
        })
        setLoadedPage(page)
      })
      .catch((err) => { if (current) setError(err.message) })
      .finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [search, formatFilter, page, revision])

  useEffect(() => {
    if (!canLoadMore || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setPage(current => current === page ? current + 1 : current)
    }, { rootMargin: '0px 0px 120px 0px' })
    observer.observe(nextPageMarker.current)
    return () => observer.disconnect()
  }, [canLoadMore, page])

  const resetResults = () => {
    setItems([])
    setTotal(0)
    setLoadedPage(0)
    setLoading(true)
    setPage(1)
  }

  const handleDelete = async (item) => {
    if (item.is_menu) return
    if (!window.confirm(`Delete "${item.content_title}" permanently?`)) return
    setError('')
    try {
      await deleteContentAsSuperadmin(item._id)
      resetResults()
      setRevision(value => value + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-espresso text-balance">All Contents</h1>
        <p className="text-sm text-neutral-500 text-pretty tabular-nums">{total ? `Showing ${items.length} of ${total} media items and menus` : 'Media items and menus across all tenants.'}</p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="size-4 text-neutral-400 absolute left-3 top-2.5" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search contents"
            value={search}
            onChange={(e) => { setSearch(e.target.value); resetResults() }}
            placeholder="Search by title, format, or tenant..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 text-sm outline-none focus:border-espresso"
          />
        </div>
        <select
          aria-label="Filter contents by type"
          value={formatFilter}
          onChange={(e) => { setFormatFilter(e.target.value); resetResults() }}
          className="px-3 py-2 rounded-xl border border-neutral-200 text-sm bg-white outline-none focus:border-espresso"
        >
          <option value="all">All Types</option>
          <option value="images">Images</option>
          <option value="videos">Videos</option>
          <option value="menus">Menus</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" className="font-semibold underline" onClick={() => setRevision(value => value + 1)}>Retry</button>
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="rounded-2xl border border-neutral-200 bg-white py-12 text-center text-sm text-neutral-500">No contents found.</div>
      )}
      {items.length > 0 && (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 2xl:columns-4">
          {items.map((item) => {
            const vid = isVideoContent(item)
            const preview = item.thumbnail_url || (!vid && (item.preview_url || item.content_url))
            return (
              <div key={contentKey(item)} className="mb-4 inline-block w-full break-inside-avoid overflow-hidden rounded-2xl border border-neutral-200 bg-white align-top">
                <div className="relative bg-neutral-900">
                  {preview ? (
                    <img
                      src={preview}
                      alt={item.content_title || 'Content preview'}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto max-h-[32rem] w-full object-contain"
                    />
                  ) : <div className="aspect-video" />}
                  {vid && (
                    <span className="absolute inset-0 bg-black/25 flex items-center justify-center text-white text-sm font-bold">▶</span>
                  )}
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono uppercase">
                    {item.content_format || 'media'}
                  </span>
                </div>
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-neutral-900 truncate">{item.content_title || 'Untitled'}</div>
                    <Link to={`/tenants/${item.tenant_id}`} className="text-xs text-espresso hover:underline truncate block">
                      {item.tenant_name}
                    </Link>
                  </div>
                  {!item.is_menu && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
      {loading && (
        <p role="status" className="py-4 text-center text-sm text-neutral-500">
          {items.length ? 'Loading more contents…' : 'Loading contents…'}
        </p>
      )}
      {canLoadMore && (
        typeof IntersectionObserver === 'undefined' ? (
          <button type="button" className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
            onClick={() => setPage(current => current + 1)}>Load more</button>
        ) : <div ref={nextPageMarker} className="h-px" aria-hidden="true" />
      )}
    </div>
  )
}
