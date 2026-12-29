import { tenantContact } from './tenantContact'

export default function TenantContactDetails({ email, phone }) {
  const contact = tenantContact(email, phone)
  return (
    <section className="rounded-lg border border-line bg-surface p-5" aria-labelledby="tenant-contact-title">
      <h2 id="tenant-contact-title" className="mb-3 text-sm font-medium text-ink">Contact Details</h2>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-xs text-muted">Email</dt>
          <dd className="break-words">{contact.emailHref
            ? <a className="font-medium text-ink underline" href={contact.emailHref}>{contact.email}</a>
            : 'No email on file'}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-muted">Phone</dt>
          <dd className="break-words">{contact.phoneHref
            ? <a className="font-medium text-ink underline" href={contact.phoneHref}>{contact.phone}</a>
            : contact.phone || 'No phone on file'}</dd>
        </div>
      </dl>
    </section>
  )
}
