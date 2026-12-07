import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Trash2 } from 'lucide-react'
import { deleteContentAsSuperadmin, listAllContents } from '../api/superadminApi'
import { isVideoContent } from '../components/StatusBadge'

export default function ContentsPage() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState('')
  const [formatFilter, setFormatFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    setError('')
    listAllContents({ search, format_filter: formatFilter, page, limit: 36 })
      .then((res) => {
        setItems(res.data || [])
        setTotal(res.total || 0)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [search, formatFilter, page])

  const handleDelete = async (item) => {
    if (item.is_menu) return
    if (!window.confirm(`Delete "${item.content_title}" permanently?`)) return
    try {
      await deleteContentAsSuperadmin(item._id)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-espresso">All Contents</h1>
        <p className="text-sm text-neutral-500">{total} media items and menus across all tenants.</p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search by title, format, or tenant..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-neutral-200 text-sm outline-none focus:border-espresso"
          />
        </div>
        <select
          value={formatFilter}
          onChange={(e) => { setFormatFilter(e.target.value); setPage(1) }}
          className="px-3 py-2 rounded-xl border border-neutral-200 text-sm bg-white outline-none focus:border-espresso"
        >
          <option value="all">All Types</option>
          <option value="images">Images</option>
          <option value="videos">Videos</option>
          <option value="menus">Menus</option>
        </select>
      </div>

      {error && <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>}

      {loading ? (
        <div className="py-12 text-center text-sm text-neutral-400">Loading contents...</div>
      ) : items.length === 0 ? (
        <div className="py-12 text-center text-sm text-neutral-400 bg-white rounded-2xl border border-neutral-200">No contents found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => {
            const vid = isVideoContent(item)
            return (
              <div key={item._id} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden flex flex-col">
                <div className="aspect-video bg-neutral-900 relative">
                  <img
                    src={item.thumbnail_url || item.preview_url || item.content_url}
                    alt={item.content_title}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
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
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
