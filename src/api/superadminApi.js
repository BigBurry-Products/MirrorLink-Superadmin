const API_BASE = (import.meta.env.VITE_API_URL || 'https://screenpilot.bigburry.com/api').replace(/\/+$/, '')
const SUPERADMIN_URL = `${API_BASE}/Superadmin`

const TOKEN_KEY = 'mirrorlink_superadmin_token'
const ADMIN_KEY = 'mirrorlink_superadmin_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function getStoredAdmin() {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_KEY) || 'null')
  } catch {
    return null
  }
}

export function setSession(token, admin) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admin || {}))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(ADMIN_KEY)
}

export async function superadminRequest(service, payload = {}) {
  const token = getToken()
  const multipart = payload instanceof FormData
  const headers = multipart ? {} : { 'Content-Type': 'application/json' }
  if (multipart) payload.set('service', service)
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(SUPERADMIN_URL, {
    method: 'POST',
    headers,
    body: multipart ? payload : JSON.stringify({ service, ...payload }),
  })

  const data = await response.json().catch(() => ({}))
  if (response.status === 401 && service !== 'login') {
    clearSession()
    window.location.href = '/login'
    throw new Error(data.status_text || 'Session expired.')
  }
  if (!response.ok || (data.status_code && data.status_code >= 400)) {
    throw new Error(data.status_text || `Request failed (${response.status})`)
  }
  return data
}

export const loginSuperadmin = (email, password) =>
  superadminRequest('login', { email, password })

export const getDashboardOverview = () =>
  superadminRequest('GetDashboardOverview')

export const listTenants = (params) =>
  superadminRequest('ListTenants', params)

export const getTenantDetails = (tenant_id) =>
  superadminRequest('GetTenantDetails', { tenant_id })

export const updateTenantSubscription = (params) =>
  superadminRequest('UpdateTenantSubscription', params)

export const listAllScreens = (params) =>
  superadminRequest('ListAllScreens', params)

export const getScreenDetails = (mirror_id) =>
  superadminRequest('GetScreenDetails', { mirror_id })

export const toggleScreenStatus = (mirror_id, is_active) =>
  superadminRequest('ToggleScreenStatus', { mirror_id, is_active })

export const listAllContents = (params) =>
  superadminRequest('ListAllContents', params)

export const deleteContentAsSuperadmin = (content_id) =>
  superadminRequest('DeleteContentAsSuperadmin', { content_id })

export const listPlans = () =>
  superadminRequest('ListPlans')

export const savePlan = (plan) =>
  superadminRequest('SavePlan', plan)

export const deletePlan = (plan_id) =>
  superadminRequest('DeletePlan', { plan_id })

export const listSubscriptions = (params) =>
  superadminRequest('ListSubscriptions', params)
