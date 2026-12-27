import React, { useEffect, useState } from 'react'
import { superadminRequest } from '../api/superadminApi'

const fields = [
  ['email', 'Email'],
  ['whatsapp', 'WhatsApp'],
  ['website', 'Website'],
  ['screens', 'Estimated screens'],
  ['sameContent', 'Same content across screens'],
  ['manageContent', 'Bigburry to manage screen content'],
  ['screenRequirements', 'Display requirements'],
  ['aiRequirements', 'Servunio AI requirements'],
  ['integrations', 'Tools and integrations'],
]

const productNames = { screenpilot: 'Screenpilot', servunio: 'Servunio AI' }

export default function EnquiriesPage() {
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    setResult(null)
    setError('')
    superadminRequest('ListEnquiries', { page })
      .then(data => { if (active) setResult(data) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [page, refresh])

  const button = 'rounded border border-espresso/20 px-3 py-2 text-sm disabled:opacity-40'

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-espresso text-balance">Enquiries</h1>
        <button type="button" className={button} onClick={() => setRefresh(value => value + 1)}>Refresh</button>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!result && !error && <p role="status">Loading enquiries…</p>}
      {result?.enquiries.length === 0 && <p>No enquiries on this page.</p>}
      {result?.enquiries.map(enquiry => (
        <details key={enquiry._id} className="rounded-lg border border-espresso/10 bg-white p-4">
          <summary className="cursor-pointer break-words">
            <strong>{enquiry.category}</strong>
            {' · '}{enquiry.products.map(product => productNames[product]).join(', ')}
            {' · '}<time dateTime={enquiry.created_at}>{new Date(enquiry.created_at).toLocaleString()}</time>
          </summary>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            {fields.filter(([key]) => enquiry[key]).map(([key, label]) => (
              <div key={key} className="min-w-0">
                <dt className="font-semibold">{label}</dt>
                <dd className="whitespace-pre-wrap break-words">{enquiry[key]}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
      {(page > 1 || result?.has_more) && (
        <div className="flex items-center gap-3">
          <button className={button} disabled={page === 1} onClick={() => setPage(value => value - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className={button} disabled={!result?.has_more} onClick={() => setPage(value => value + 1)}>Next</button>
        </div>
      )}
    </section>
  )
}
