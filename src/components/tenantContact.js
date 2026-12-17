export function tenantContact(emailValue, phoneValue) {
  const email = String(emailValue || '').trim()
  const phone = String(phoneValue || '').trim()
  const dial = phone.replace(/[^+0-9]/g, '')
  return {
    email,
    phone,
    emailHref: /^[^\s@?#]+@[^\s@?#]+$/.test(email)
      ? `mailto:${encodeURIComponent(email).replace('%40', '@')}`
      : '',
    phoneHref: /^\+?\d+$/.test(dial) ? `tel:${dial}` : '',
  }
}
